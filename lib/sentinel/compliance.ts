import { createHash } from "node:crypto";
import { request as httpsRequest } from "node:https";
import { getBlockNumber, getLogsByTopic, type RpcLog } from "./rpc";
import {
  getSentinelDb,
  getRiskAddresses,
  getRiskAddress,
  upsertRiskAddresses,
  insertFreezeEvents,
  readFlows,
  insertAlerts,
  seedComplianceFromEnv,
  migrateComplianceClientHashes,
  type Chain,
  type FreezeEvent,
  type RiskAddress,
  type SentinelAlert,
} from "./database";

/* Stablecoin contracts and blacklist event topics (keccak256 of signatures). */
const ETH_TOKENS = {
  USDT: {
    address: "0xdac17f958d2ee523a2206206994597c13d831ec7",
    events: {
      AddedBlackList: "0x42e160154868087d6bfdc0ca23d96a1c1cfa32f1b72ba9ba27b69b98a0d819dc",
      RemovedBlackList: "0xd7e9ec6e6ecd65492dce6bf513cd6867560d49544421d0783ddf06e76c24470c",
      DestroyedBlackFunds: "0x61e6e66b0d6339b2980aecc6ccc0039736791f0ccde9ed512e789a7fbdd698c6",
    },
  },
  USDC: {
    address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
    events: {
      Blacklisted: "0xffa4e6181777692565cf28528fc88fd1516ea86b56da075235fa575af6a4b855",
      // UnBlacklisted(address) in Circle FiatToken; the previous value was a corrupt 67-hex-digit topic.
      Unblacklisted: "0x117e3210bb9aa7d9baff172026820255c6f6c30ba8999d1c2fd88e2848137c4e",
    },
  },
} as const;

const TRON_TOKENS = {
  USDT: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
  USDC: "TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8",
} as const;

export function complianceKeyHash(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

function normalize(address: string, chain: Chain) {
  return chain === "tron" ? address.trim() : address.trim().toLowerCase();
}

function short(address: string) {
  return address.length > 14 ? `${address.slice(0, 8)}…${address.slice(-6)}` : address;
}

function padAddress(topic: string) {
  return `0x${topic.slice(-40).toLowerCase()}`;
}

export type RiskAssessment = {
  address: string;
  chain: Chain;
  decision: "allow" | "review" | "block";
  score: number;
  reasons: string[];
  matched: Array<{ reason: string; source: string; token: string; detail: string }>;
  hops: Array<{ from: string; hop: number; txHash: string; asset: string; amount: number }>;
  checkedAt: string;
};

/** Score an address for deposit screening. 0 = clean, 100 = certain taint. */
export function assessAddress(rawAddress: string, chain: Chain): RiskAssessment {
  const address = normalize(rawAddress, chain);
  const matched: RiskAssessment["matched"] = [];
  const reasons: string[] = [];
  const hops: RiskAssessment["hops"] = [];
  let score = 0;

  const direct = getRiskAddress(address, chain);
  if (direct) {
    matched.push({ reason: direct.reason, source: direct.source, token: direct.token, detail: direct.detail });
    if (direct.reason === "FROZEN") {
      score += 90;
      reasons.push(`Address was frozen by the ${direct.token} issuer (${direct.source})`);
    } else if (direct.reason === "SANCTION") {
      score += 95;
      reasons.push(`Address is on the ${direct.source} sanctions list`);
    } else {
      score += 80;
      reasons.push(`Address matches a known ${direct.source} cluster`);
    }
  }

  // Multi-hop screening: stored flows from a flagged root/source landing here.
  const risky = new Set(getRiskAddresses(chain).map((r) => r.address));
  if (risky.size > 0) {
    for (const flow of readFlows(1000, false, chain)) {
      if (normalize(flow.to_addr, chain) !== address) continue;
      const fromRisk = risky.has(normalize(flow.from_addr, chain));
      const rootRisk = risky.has(normalize(flow.root_wallet, chain));
      if (!fromRisk && !rootRisk) continue;
      const hop = Math.max(1, flow.hop);
      hops.push({ from: flow.from_addr, hop, txHash: flow.tx_hash, asset: flow.asset, amount: flow.amount });
      if (hop <= 1) {
        score += 55;
        reasons.push(`Direct inbound from a flagged address (${short(flow.from_addr)})`);
      } else if (hop === 2) {
        score += 35;
        reasons.push(`Funds arrived via ${hop} hops from a flagged address`);
      } else if (hop === 3) {
        score += 20;
        reasons.push(`Funds arrived via ${hop} hops from a flagged address`);
      }
    }
  }

  score = Math.min(100, score);
  const decision: RiskAssessment["decision"] = score >= 80 ? "block" : score >= 40 ? "review" : "allow";
  return { address, chain, decision, score, reasons, matched, hops, checkedAt: new Date().toISOString() };
}

/* ---------- Freeze-event polling ---------- */

function eventNameFor(topic: string): string {
  for (const token of Object.values(ETH_TOKENS)) {
    for (const [name, value] of Object.entries(token.events)) {
      if (value === topic) return name;
    }
  }
  return "Blacklist";
}

/** Normalise a block number to a canonical 0x hex string (even-length leading-zero hex is rejected by some nodes). */
function toBlockHex(block: number): string {
  if (!Number.isInteger(block) || block < 0) throw new Error(`invalid block number: ${block}`);
  return `0x${block.toString(16)}`;
}

export async function pollEthereumFreezes(): Promise<{ events: FreezeEvent[]; error?: string }> {
  try {
    const head = parseInt(await getBlockNumber(), 16);
    const from = Math.max(0, head - 2);
    const hexFrom = toBlockHex(from);
    const events: FreezeEvent[] = [];
    for (const [symbol, token] of Object.entries(ETH_TOKENS)) {
      for (const topic of Object.values(token.events)) {
        // Pin toBlock to "latest": a lagging load-balanced backend can never
        // reject a toBlock past its own head ("block range extends beyond current
        // head block"); the poll window stays bounded by from.
        const logs = await getLogsByTopic(hexFrom, "latest", token.address, topic);
        for (const log of logs) {
          const address = padAddress(log.topics[1] ?? "");
          if (!address.startsWith("0x")) continue;
          events.push({
            id: `eth:${log.transactionHash}:${log.logIndex}:${topic}`.slice(0, 200),
            chain: "ethereum",
            token: symbol,
            event: eventNameFor(topic),
            address,
            tx_hash: log.transactionHash,
            block_number: parseInt(log.blockNumber, 16),
            detected_at: new Date().toISOString(),
          });
        }
      }
    }
    return { events };
  } catch (error) {
    return { events: [], error: error instanceof Error ? error.message : String(error) };
  }
}

// Free TronGrid API key (optional): sent only to api.trongrid.io; keyless when unset.
const TRONGRID_KEY = (process.env.TRONGRID_API_KEY || "").trim();
function tronGridHeaders(url: URL): Record<string, string> {
  return TRONGRID_KEY && url.hostname === "api.trongrid.io" ? { "TRON-PRO-API-KEY": TRONGRID_KEY } : {};
}

/** TronGrid rate-limits bursts (HTTP 429, even with a key): retry twice with a short backoff. */
async function retryTronRateLimit<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (attempt >= 2 || !/TronGrid 429/.test(message)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
}

export async function pollTronFreezes(): Promise<{ events: FreezeEvent[]; error?: string }> {
  const api = (process.env.SENTINEL_TRON_RPC_URL || "https://api.trongrid.io").replace(/\/$/, "");
  const events: FreezeEvent[] = [];
  let requested = 0;
  try {
    for (const [symbol, contract] of Object.entries(TRON_TOKENS)) {
      for (const eventName of ["AddedBlacklist", "AddedBlackList", "Blacklisted"]) {
        // Space requests out: TronGrid answers bursts with HTTP 429, even with an API key.
        if (requested++ > 0) await new Promise((resolve) => setTimeout(resolve, 700));
        const url = `${api}/v1/contracts/${contract}/events?event_name=${eventName}&limit=20`;
        const text = await retryTronRateLimit(() => new Promise<string>((resolve, reject) => {
          const parsed = new URL(url);
          const req = httpsRequest(
            {
              hostname: parsed.hostname,
              path: `${parsed.pathname}${parsed.search}`,
              method: "GET",
              headers: { accept: "application/json", "user-agent": "sentinel-compliance/1.0", ...tronGridHeaders(parsed) },
              timeout: 12000,
            },
            (res) => {
              let body = "";
              res.on("data", (chunk) => (body += chunk));
              res.on("end", () => {
                if ((res.statusCode ?? 0) !== 200) reject(new Error(`TronGrid ${res.statusCode}`));
                else resolve(body);
              });
            },
          );
          req.on("timeout", () => req.destroy(new Error("TronGrid timeout")));
          req.on("error", reject);
          req.end();
        }));
        const json = JSON.parse(text) as { data?: Array<Record<string, unknown>> };
        for (const item of json.data ?? []) {
          const address = String(item.address ?? item._user ?? item.user ?? "");
          const txHash = String(item.transaction_id ?? item.txID ?? "");
          if (!address || !txHash) continue;
          events.push({
            id: `tron:${txHash}:${eventName}:${address}`.slice(0, 200),
            chain: "tron",
            token: symbol,
            event: eventName,
            address,
            tx_hash: txHash,
            block_number: Number(item.block_number ?? 0),
            detected_at: new Date().toISOString(),
          });
        }
      }
    }
    return { events };
  } catch (error) {
    return { events: [], error: error instanceof Error ? error.message : String(error) };
  }
}

/** Store freeze events, mark addresses frozen, alert clients watching them. */
export function applyFreezeEvents(events: FreezeEvent[]) {
  seedComplianceFromEnv();
  migrateComplianceClientHashes();
  const active = events.filter((e) => !/removed|unblack/i.test(e.event));
  if (active.length === 0) return;
  insertFreezeEvents(events);
  const now = new Date().toISOString();
  upsertRiskAddresses(
    active.map((e) => ({
      address: normalize(e.address, e.chain),
      chain: e.chain,
      token: e.token,
      reason: "FROZEN",
      source: `${e.token} issuer`,
      detail: `${e.event} at block ${e.block_number} (tx ${short(e.tx_hash)})`,
      first_seen: now,
      last_seen: now,
    })),
  );

  const watched = getSentinelDb()
    .prepare("SELECT client_id, label FROM sentinel_client_addresses WHERE address = ? AND chain = ?")
    .all() as Array<{ client_id: string; label: string }>;
  const alerts: SentinelAlert[] = [];
  for (const event of active) {
    const rows = getSentinelDb()
      .prepare("SELECT client_id, label FROM sentinel_client_addresses WHERE address = ? AND chain = ?")
      .all(normalize(event.address, event.chain), event.chain) as Array<{ client_id: string; label: string }>;
    for (const row of rows) {
      alerts.push({
        id: `RISK:${event.id}:${row.client_id}`.slice(0, 200),
        block_number: event.block_number,
        tx_hash: event.tx_hash,
        kind: "RISK_FREEZE",
        severity: "high",
        from_addr: event.address,
        to_addr: event.address,
        value_eth: 0,
        detail: `${event.token} address ${row.label || short(event.address)} was frozen (${event.event}).`,
        proposed_action: "DRY RUN → review deposits from this address and pause automatic crediting.",
        simulated_result: "Simulation: no external action taken. Alert staged for operator review.",
        detected_at: now,
      });
    }
  }
  if (alerts.length) insertAlerts(alerts);
  void watched;
}
