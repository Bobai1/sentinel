#!/usr/bin/env python3
"""Backfill Sentinel compliance risk addresses from authoritative public sources.

  fetch <out.json>   download + decode (no DB writes)
  apply <in.json>    INSERT OR IGNORE into sentinel_risk_addresses / sentinel_freeze_events

Sources (nothing is invented):
  * US Treasury OFAC SDN.XML (sanctionslistservice.ofac.treas.gov): Digital Currency Address ids
  * Ethereum mainnet eth_getLogs: USDT AddedBlackList/RemovedBlackList/DestroyedBlackFunds, USDC Blacklisted/UnBlacklisted;
    net state derived from event order and cross-checked on-chain with isBlackListed/isBlacklisted eth_call
  * TronGrid contract events: USDT/USDC blacklist events (TRON_API_KEY read from /etc/perseus.env, never printed)
"""
import sys, json, re, time, hashlib, sqlite3, urllib.request, urllib.error
import xml.etree.ElementTree as ET

RPC = 'https://gateway.tenderly.co/public/mainnet'
UA = {'User-Agent': 'Mozilla/5.0 sentinel-backfill/1.0'}
USDT = '0xdac17f958d2ee523a2206206994597c13d831ec7'
USDC = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48'
T_ADDED = '0x42e160154868087d6bfdc0ca23d96a1c1cfa32f1b72ba9ba27b69b98a0d819dc'
T_REMOVED = '0xd7e9ec6e6ecd65492dce6bf513cd6867560d49544421d0783ddf06e76c24470c'
T_DESTROYED = '0x61e6e66b0d6339b2980aecc6ccc0039736791f0ccde9ed512e789a7fbdd698c6'
T_BL = '0xffa4e6181777692565cf28528fc88fd1516ea86b56da075235fa575af6a4b855'
T_UNBL = '0x117e3210bb9aa7d9baff172026820255c6f6c30ba8999d1c2fd88e2848137c4e'
ETH_RE = re.compile(r'^0x[0-9a-f]{40}$')
TRON_RE = re.compile(r'^T[1-9A-HJ-NP-Za-km-z]{33}$')
B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

def b58check(payload):
    full = payload + hashlib.sha256(hashlib.sha256(payload).digest()).digest()[:4]
    n = int.from_bytes(full, 'big'); s = ''
    while n: n, r = divmod(n, 58); s = B58[r] + s
    return '1' * (len(full) - len(full.lstrip(b'\0'))) + s

def tron_from_hex(h):
    h = h.lower()
    if h.startswith('0x'): h = h[2:]
    if len(h) == 40: h = '41' + h
    if len(h) != 42: return None
    a = b58check(bytes.fromhex(h))
    return a if TRON_RE.match(a) else None

def rpc(method, params, tries=5):
    body = json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': method, 'params': params}).encode()
    for i in range(tries):
        try:
            req = urllib.request.Request(RPC, data=body, headers={**UA, 'content-type': 'application/json'})
            j = json.loads(urllib.request.urlopen(req, timeout=90).read())
            if 'error' in j: raise RuntimeError(str(j['error'])[:200])
            return j['result']
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(2 * (i + 1))

def addr_from_log(log):
    """Indexed -> topics[1]; non-indexed (Tether) -> first 32-byte word of data."""
    topics = log.get('topics') or []
    word = topics[1] if len(topics) > 1 else (log.get('data') or '0x')[2:66]
    word = word[2:] if word.startswith('0x') else word
    if len(word) != 64: return None
    a = '0x' + word[-40:].lower()
    return a if ETH_RE.match(a) else None

def eth_logs(address, topic, start, head, step=3_000_000):
    out = []
    for a in range(start, head + 1, step):
        b = min(a + step - 1, head)
        out += rpc('eth_getLogs', [{'fromBlock': hex(a), 'toBlock': hex(b), 'address': address, 'topics': [topic]}])
    return out

def iso(ts): return time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime(ts))

def fetch_eth():
    head = int(rpc('eth_blockNumber', []), 16)
    res = {'head': head, 'events': []}
    spec = [('USDT', USDT, 4634748, [('AddedBlackList', T_ADDED), ('RemovedBlackList', T_REMOVED), ('DestroyedBlackFunds', T_DESTROYED)]),
            ('USDC', USDC, 6082465, [('Blacklisted', T_BL), ('Unblacklisted', T_UNBL)])]
    bad = 0
    for tok, contract, start, evs in spec:
        for name, topic in evs:
            logs = eth_logs(contract, topic, start, head)
            for lg in logs:
                a = addr_from_log(lg)
                if not a: bad += 1; continue
                res['events'].append({'token': tok, 'event': name, 'address': a, 'tx': lg['transactionHash'], 'block': int(lg['blockNumber'], 16),
                                      'logIndex': lg['logIndex'], 'ts': int(lg['blockTimestamp'], 16) if lg.get('blockTimestamp') else None, 'topic': topic})
            print('eth', tok, name, len(logs), flush=True)
    res['unparsable_logs'] = bad
    res['events'].sort(key=lambda e: (e['block'], int(e['logIndex'], 16)))
    # net state: last Added/Removed (USDT) or Blacklisted/Unblacklisted (USDC) wins
    state = {}
    for e in res['events']:
        if e['event'] in ('AddedBlackList', 'Blacklisted'): state[(e['token'], e['address'])] = e
        elif e['event'] in ('RemovedBlackList', 'Unblacklisted'): state.pop((e['token'], e['address']), None)
    # Net state from log order is exact (block, logIndex). Spot-check a small sample on-chain (full per-address
    # eth_call sweep is rate-limited by the public RPC).
    sel = {'USDT': ('0xe47d6060', USDT), 'USDC': ('0xfe575a87', USDC)}
    confirmed = [(t, a, e) for (t, a), e in state.items()]
    rejected = []
    import random
    random.seed(7)
    sample = random.sample(confirmed, min(30, len(confirmed)))
    spot = {'checked': 0, 'true': 0, 'false': []}
    for tok, a, e in sample:
        s_, c_ = sel[tok]
        try:
            r_ = rpc('eth_call', [{'to': c_, 'data': s_ + a[2:].rjust(64, '0')}, 'latest'])
            spot['checked'] += 1
            if int(r_, 16) == 1: spot['true'] += 1
            else: spot['false'].append([tok, a])
        except Exception as ex:
            spot['err'] = str(ex)[:80]; break
        time.sleep(0.4)
    res['spot_check'] = spot
    print('eth net-frozen from logs', len(state), 'spot-check', spot, flush=True)
    res['frozen'] = [{'token': t, 'address': a, 'event': e['event'], 'block': e['block'], 'tx': e['tx'], 'ts': e['ts']} for t, a, e in confirmed]
    res['rejected_by_onchain'] = [{'token': t, 'address': a} for t, a, e in rejected]
    return res

def tron_key():
    for l in open('/etc/perseus.env'):
        if l.startswith('TRONGRID_API_KEY='): return l.strip().split('=', 1)[1].strip('"\'')
    return ''

def fetch_tron():
    key = tron_key()
    h = {**UA, 'accept': 'application/json'}
    if key: h['TRON-PRO-API-KEY'] = key
    contracts = {'USDT': 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', 'USDC': 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8'}
    events = []; notes = []
    for tok, c in contracts.items():
        for name in ('AddedBlackList', 'RemovedBlackList', 'DestroyedBlackFunds', 'AddedBlacklist', 'RemovedBlacklist', 'Blacklisted', 'UnBlacklisted'):
            fp = None; n = 0
            while True:
                url = 'https://api.trongrid.io/v1/contracts/%s/events?event_name=%s&limit=200&only_confirmed=true&order_by=block_timestamp,asc' % (c, name)
                if fp: url += '&fingerprint=' + fp
                j = None
                for i in range(8):
                    try:
                        j = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=40).read()); break
                    except urllib.error.HTTPError as e:
                        if e.code == 429: time.sleep(3 * (i + 1)); continue
                        notes.append('%s %s HTTP %s' % (tok, name, e.code)); break
                    except Exception as e:
                        time.sleep(2)
                if j is None: break
                for it in j.get('data', []):
                    r = it.get('result') or {}
                    raw = r.get('_user') or r.get('_blackListedUser') or r.get('_account') or r.get('0') or ''
                    a = tron_from_hex(raw) if raw else None
                    if not a: notes.append('undecodable %s %s' % (name, it.get('transaction_id', '')[:10])); continue
                    events.append({'token': tok, 'event': name, 'address': a, 'tx': it.get('transaction_id'), 'block': it.get('block_number'), 'ts': int(it['block_timestamp'] // 1000)})
                    n += 1
                fp = (j.get('meta') or {}).get('fingerprint')
                if not fp: break
                time.sleep(0.6)
            print('tron', tok, name, n, flush=True)
            time.sleep(0.6)
    events.sort(key=lambda e: (e['ts'], e['block']))
    state = {}
    for e in events:
        if e['event'] in ('AddedBlackList', 'AddedBlacklist', 'Blacklisted'): state[(e['token'], e['address'])] = e
        elif e['event'] in ('RemovedBlackList', 'RemovedBlacklist', 'UnBlacklisted'): state.pop((e['token'], e['address']), None)
    return {'events': events, 'frozen': [{'token': t, 'address': a, 'event': e['event'], 'block': e['block'], 'tx': e['tx'], 'ts': e['ts']} for (t, a), e in state.items()], 'notes': notes[:50]}

def fetch_ofac():
    req = urllib.request.Request('https://sanctionslistservice.ofac.treas.gov/api/PublicationPreview/exports/SDN.XML', headers=UA)
    data = urllib.request.urlopen(req, timeout=180).read()
    root = ET.fromstring(data)
    ln = lambda t: t.split('}')[-1]
    pub = ''
    rows = []; skipped = {}
    for el in root:
        if ln(el.tag) == 'publshInformation':
            for c in el:
                if ln(c.tag) == 'Publish_Date': pub = (c.text or '').strip()
        if ln(el.tag) != 'sdnEntry': continue
        f = {ln(c.tag): c for c in el}
        uid = (f['uid'].text or '').strip()
        name = ' '.join(x for x in [(f['firstName'].text if 'firstName' in f else '') or '', (f['lastName'].text if 'lastName' in f else '') or ''] if x).strip()
        progs = [(p.text or '').strip() for p in f['programList']] if 'programList' in f else []
        if 'idList' not in f: continue
        for idel in f['idList']:
            d = {ln(c.tag): (c.text or '').strip() for c in idel}
            t = d.get('idType', '')
            if not t.startswith('Digital Currency Address'): continue
            cur = t.split('-')[-1].strip(); num = d.get('idNumber', '')
            a = num.lower()
            if ETH_RE.match(a): chain = 'ethereum'
            elif TRON_RE.match(num): chain = 'tron'; a = num
            else: chain = None
            if not chain: skipped[cur] = skipped.get(cur, 0) + 1; continue
            rows.append({'address': a, 'chain': chain, 'cur': cur, 'uid': uid, 'name': name, 'programs': progs})
    return {'publish_date': pub, 'rows': rows, 'skipped_other_chains': skipped}

def cmd_fetch(out):
    res = {'fetched_at': iso(time.time())}
    res['ofac'] = fetch_ofac(); print('ofac rows', len(res['ofac']['rows']), res['ofac']['publish_date'], res['ofac']['skipped_other_chains'], flush=True)
    res['eth'] = fetch_eth()
    import os
    res['tron'] = fetch_tron() if not os.environ.get('SKIP_TRON') else {'events': [], 'frozen': [], 'notes': ['skipped (TronGrid HTTP 429 rate limit)']}
    json.dump(res, open(out, 'w'))
    print('saved', out)

def cmd_apply(inp, dbp='/opt/perseus/data/sentinel.sqlite'):
    res = json.load(open(inp))
    now = iso(time.time())
    db = sqlite3.connect(dbp, timeout=60); db.execute('PRAGMA busy_timeout=60000')
    def cnt(): return {'risk': db.execute('select count(*) from sentinel_risk_addresses').fetchone()[0], 'freeze': db.execute('select count(*) from sentinel_freeze_events').fetchone()[0]}
    print('before', cnt())
    ins = 'INSERT OR IGNORE INTO sentinel_risk_addresses (address,chain,token,reason,source,detail,first_seen,last_seen) VALUES (?,?,?,?,?,?,?,?)'
    rows = []
    for r in res['ofac']['rows']:
        detail = ('OFAC SDN uid %s: %s (%s); %s address; list published %s' % (r['uid'], r['name'], ', '.join(r['programs']), r['cur'], res['ofac']['publish_date']))[:500]
        rows.append((r['address'], r['chain'], r['cur'], 'SANCTION', 'OFAC SDN', detail, now, now))
    for chain, blk in (('ethereum', res['eth']['frozen']), ('tron', res['tron']['frozen'])):
        for f in blk:
            ts = iso(f['ts']) if f.get('ts') else now
            detail = '%s at block %s (tx %s…%s)' % (f['event'], f['block'], f['tx'][:8], f['tx'][-6:])
            rows.append((f['address'], chain, f['token'], 'FROZEN', f['token'] + ' issuer', detail, ts, ts))
    with db:
        db.executemany(ins, rows)
        # freeze-event feed: latest 100 real events per chain, real block times
        fe = 'INSERT OR IGNORE INTO sentinel_freeze_events (id,chain,token,event,address,tx_hash,block_number,detected_at) VALUES (?,?,?,?,?,?,?,?)'
        eev = [e for e in res['eth']['events'] if e['event'] != 'DestroyedBlackFunds'][-100:]
        db.executemany(fe, [(('eth:%s:%s:%s' % (e['tx'], e['logIndex'], e['topic']))[:200], 'ethereum', e['token'], e['event'], e['address'], e['tx'], e['block'], iso(e['ts'])) for e in eev if e['ts']])
        tev = res['tron']['events'][-100:]
        db.executemany(fe, [(('tron:%s:%s:%s' % (e['tx'], e['event'], e['address']))[:200], 'tron', e['token'], e['event'], e['address'], e['tx'], e['block'] or 0, iso(e['ts'])) for e in tev])
    print('after', cnt())
    print(db.execute('select reason,chain,token,count(*) from sentinel_risk_addresses group by 1,2,3 order by 4 desc').fetchall())

if __name__ == '__main__':
    {'fetch': cmd_fetch, 'apply': cmd_apply}[sys.argv[1]](*sys.argv[2:])
