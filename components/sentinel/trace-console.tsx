"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { FlowView, TraceSnapshot } from "@/lib/sentinel/types";
import type { Dossier } from "@/lib/sentinel/dossier";
import { Count } from "@/components/perseus/fx";

function short(address: string) {
  if (!address) return "—";
  return `${address.slice(0, 8)}…${address.slice(-6)}`;
}

function clock(iso: string) {
  return iso.length >= 19 ? iso.slice(11, 19) : "—";
}

function amount(flow: FlowView) {
  return `${flow.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${flow.asset}`;
}

export function TraceConsole({ initial }: { initial: TraceSnapshot }) {
  const [chain, setChain] = useState<"ethereum" | "tron">("ethereum");
  const [data, setData] = useState(initial);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletLabel, setWalletLabel] = useState("");
  const [walletNote, setWalletNote] = useState("");
  const [endpointAddress, setEndpointAddress] = useState("");
  const [endpointLabel, setEndpointLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initial.leads[0]?.id ?? null);
  const [backtraceSummary, setBacktraceSummary] = useState("");
  const [selectedWallet, setSelectedWallet] = useState("");
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);

  const load = async (activeChain: "ethereum" | "tron" = chain) => {
    try {
      const response = await fetch(`/api/sentinel/trace?chain=${activeChain}`, { cache: "no-store" });
      if (response.ok) setData((await response.json()) as TraceSnapshot);
    } catch {
      // keep the last good snapshot
    }
  };

  useEffect(() => {
    void load(chain);
    const id = setInterval(() => void load(chain), 5000);
    return () => clearInterval(id);
  }, [chain]);

  async function submit(event: FormEvent | null, action: string, payload: Record<string, string>, reset: () => void) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/sentinel/trace", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, chain, ...payload }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "Could not save that address.");
        return;
      }
      reset();
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function runBacktrace(address: string) {
    setBusy(true);
    setError("");
    setBacktraceSummary("Loading history from TronGrid…");
    try {
      const response = await fetch("/api/sentinel/trace", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "backtrace", chain: "tron", address }),
      });
      const body = (await response.json()) as { error?: string; summary?: string };
      if (!response.ok || !body.summary) {
        setError(body.error ?? "Backtrace failed.");
        setBacktraceSummary("");
        return;
      }
      setBacktraceSummary(body.summary);
      await load("tron");
    } finally {
      setBusy(false);
    }
  }

  async function openWallet(address: string) {
    setSelectedWallet(address);
    setDossier(null);
    setDossierLoading(true);
    try {
      const response = await fetch(
        `/api/sentinel/wallet?chain=${chain}&address=${encodeURIComponent(address)}`,
        { cache: "no-store" },
      );
      if (response.ok) setDossier((await response.json()) as Dossier);
      else setError("Could not load that wallet's history.");
    } finally {
      setDossierLoading(false);
    }
  }

  const selected = data.leads.find((lead) => lead.id === selectedId) ?? data.leads[0];
  const path = selected
    ? [
        { address: selected.root_wallet, label: selected.root_label, hop: 0 },
        ...data.flows
          .filter((flow) => flow.root_wallet === selected.root_wallet && flow.hop > 0 && flow.hop < selected.hop)
          .sort((a, b) => a.hop - b.hop)
          .map((flow) => ({ address: flow.to_addr, label: flow.to_label, hop: flow.hop })),
        { address: selected.from_addr, label: "", hop: selected.hop },
        { address: selected.to_addr, label: selected.to_label, hop: selected.hop + 1 },
      ]
    : [];

  const explorerAddr = (chainName: string, address: string) =>
    chainName === "tron" ? `https://tronscan.org/#/address/${address}` : `https://etherscan.io/address/${address}`;
  const explorerTx = (chainName: string, hash: string) =>
    chainName === "tron" ? `https://tronscan.org/#/transaction/${hash}` : `https://etherscan.io/tx/${hash}`;

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
        <div className="seg" role="group" aria-label="Chain">
          {(["ethereum", "tron"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={chain === option}
              onClick={() => {
                setChain(option);
                setSelectedId(null);
                setWalletAddress("");
                setEndpointAddress("");
                setError("");
                setBacktraceSummary("");
                setDossier(null);
                setSelectedWallet("");
              }}
            >
              {option === "ethereum" ? "Ethereum · ETH / ERC-20" : "Tron · TRX / TRC-20"}
            </button>
          ))}
        </div>
        <span className="live-state">
          <span className="live-dot" aria-hidden="true" />
          {chain === "tron" ? `TRON block #${data.tronLastBlock.toLocaleString("en-US")}` : "Ethereum mainnet"}
          {" · refreshes every 5s"}
        </span>
      </div>

      <div className="kpis reveal">
        <div className="kpi"><Count value={data.wallets.length} /><span>Tracked wallets</span></div>
        <div className="kpi"><Count value={data.endpoints.length} /><span>KYC endpoints</span></div>
        <div className="kpi"><Count value={data.leadCount} /><span>KYC leads</span></div>
        <div className="kpi"><Count value={data.activeHops} /><span>Active hop addresses</span></div>
        <div className="kpi"><Count value={data.flows.length} /><span>Recent flows</span></div>
      </div>

      {error ? <div className="banner err" role="alert">{error}</div> : null}
      {data.traceError ? (
        <div className="banner" style={{ borderColor: "rgba(231,196,138,.45)", background: "rgba(231,196,138,.07)", color: "var(--gold)" }}>
          Tracing error: {data.traceError}
        </div>
      ) : null}
      {backtraceSummary ? <div className="banner ok" role="status">{backtraceSummary}</div> : null}

      <div className="cols">
        <section className="pn" aria-labelledby="wallets">
          <div className="pn-head">
            <div>
              <h2 id="wallets">Tracked wallets</h2>
              <p>Wallets whose outflows are followed for up to three hops.</p>
            </div>
          </div>
          <form
            className="fm"
            onSubmit={(event) =>
              submit(event, "add-wallet", { address: walletAddress, label: walletLabel, note: walletNote }, () => {
                setWalletAddress("");
                setWalletLabel("");
                setWalletNote("");
              })
            }
          >
            <div className="fm-row">
              <label className="fld">
                <span>Address</span>
                <input
                  className="mono"
                  value={walletAddress}
                  onChange={(event) => setWalletAddress(event.target.value)}
                  placeholder={chain === "tron" ? "T… Tron wallet address" : "0x… wallet address"}
                  spellCheck={false}
                />
              </label>
              <label className="fld">
                <span>Label</span>
                <input value={walletLabel} onChange={(event) => setWalletLabel(event.target.value)} placeholder="e.g. VALR hot wallet" />
              </label>
            </div>
            <label className="fld">
              <span>Note (optional)</span>
              <input value={walletNote} onChange={(event) => setWalletNote(event.target.value)} placeholder="Why this wallet is tracked" />
            </label>
            <button type="submit" disabled={busy} className="btn light sm">Track wallet</button>
          </form>
          {data.wallets.length === 0 ? (
            <div className="empty"><b>No wallets tracked yet.</b>Add one above.</div>
          ) : (
            <div className="tbl-wrap" style={{ maxHeight: 340, overflowY: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr><th>Wallet</th><th className="act">Actions</th></tr>
                </thead>
                <tbody>
                  {data.wallets.map((wallet) => (
                    <tr key={wallet.address} className={selectedWallet === wallet.address ? "sel" : ""}>
                      <td>
                        <button
                          type="button"
                          onClick={() => void openWallet(wallet.address)}
                          title="Inspect funding sources and destinations"
                          style={{ background: "none", border: 0, padding: 0, color: "inherit", textAlign: "left", cursor: "pointer", font: "inherit" }}
                        >
                          <span className="lbl">{wallet.label || "Unlabelled"}</span>
                          <span className="sub mono">{short(wallet.address)}</span>
                        </button>
                      </td>
                      <td className="act">
                        <span style={{ display: "inline-flex", gap: 8 }}>
                          <button type="button" className="btn dark sm" onClick={() => void openWallet(wallet.address)}>Inspect</button>
                          {wallet.chain === "tron" ? (
                            <button type="button" className="btn dark sm" disabled={busy} onClick={() => void runBacktrace(wallet.address)}>Backtrace</button>
                          ) : null}
                          <button
                            type="button"
                            className="btn danger sm"
                            disabled={busy}
                            onClick={() => submit(null, "remove-wallet", { address: wallet.address }, () => {})}
                          >
                            Remove
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="pn" aria-labelledby="endpoints">
          <div className="pn-head">
            <div>
              <h2 id="endpoints">KYC endpoints</h2>
              <p>Exchange deposits, custody providers and OTC desks. Funds arriving here become leads.</p>
            </div>
          </div>
          <form
            className="fm"
            onSubmit={(event) =>
              submit(event, "add-endpoint", { address: endpointAddress, label: endpointLabel }, () => {
                setEndpointAddress("");
                setEndpointLabel("");
              })
            }
          >
            <div className="fm-row">
              <label className="fld">
                <span>Address</span>
                <input
                  className="mono"
                  value={endpointAddress}
                  onChange={(event) => setEndpointAddress(event.target.value)}
                  placeholder={chain === "tron" ? "T… deposit / hot wallet" : "0x… deposit / hot wallet"}
                  spellCheck={false}
                />
              </label>
              <label className="fld">
                <span>Label</span>
                <input value={endpointLabel} onChange={(event) => setEndpointLabel(event.target.value)} placeholder="e.g. VALR deposit" />
              </label>
            </div>
            <button type="submit" disabled={busy} className="btn light sm">Label endpoint</button>
          </form>
          {data.endpoints.length === 0 ? (
            <div className="empty"><b>No endpoints labelled yet.</b>Add an exchange deposit address above to start generating leads.</div>
          ) : (
            <div className="tbl-wrap" style={{ maxHeight: 340, overflowY: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr><th>Endpoint</th><th className="act">Actions</th></tr>
                </thead>
                <tbody>
                  {data.endpoints.map((endpoint) => (
                    <tr key={endpoint.address}>
                      <td>
                        <span className="lbl" style={{ color: "#8fe3b8" }}>{endpoint.label}</span>
                        <span className="sub mono">{short(endpoint.address)}</span>
                      </td>
                      <td className="act">
                        <button
                          type="button"
                          className="btn danger sm"
                          disabled={busy}
                          onClick={() => submit(null, "remove-endpoint", { address: endpoint.address }, () => {})}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {selectedWallet ? (
        <section className="pn" aria-labelledby="dossier">
          <div className="pn-head">
            <h2 id="dossier">Wallet dossier</h2>
            <span className="chip mono">{short(selectedWallet)}</span>
          </div>
          {dossierLoading ? (
            <div className="empty">Loading wallet history…</div>
          ) : dossier ? (
            <div className="pn-body" style={{ display: "grid", gap: 20 }}>
              <dl className="dl">
                <div><dt>Transfers</dt><dd style={{ font: "500 24px/1 var(--head)" }}>{dossier.transfers}</dd></div>
                <div><dt>First activity</dt><dd className="mono">{clock(dossier.firstActivity)}</dd></div>
                <div><dt>Last activity</dt><dd className="mono">{clock(dossier.lastActivity)}</dd></div>
              </dl>

              {Object.keys(dossier.totals).length > 0 ? (
                <div className="chips">
                  {Object.entries(dossier.totals).map(([asset, total]) => (
                    <span key={asset} className="chip">
                      {asset} · in {total.in.toLocaleString("en-US", { maximumFractionDigits: 2 })} · out{" "}
                      {total.out.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="cols" style={{ alignItems: "start" }}>
                {([
                  { title: "Funding sources", rows: dossier.inflow, color: "#8fe3b8", none: "No inbound transfers found." },
                  { title: "Destinations", rows: dossier.outflow, color: "var(--gold)", none: "No outbound transfers found." },
                ] as const).map((group) => (
                  <div key={group.title} style={{ minWidth: 0 }}>
                    <p className="eyebrow" style={{ color: group.color }}>{group.title}</p>
                    {group.rows.length === 0 ? (
                      <p className="note">{group.none}</p>
                    ) : (
                      <div className="tbl-wrap">
                        <table className="tbl">
                          <tbody>
                            {group.rows.map((row) => (
                              <tr key={`${row.address}-${row.asset}`}>
                                <td className="addr">
                                  <a href={explorerAddr(dossier.chain, row.address)} target="_blank" rel="noreferrer">
                                    {row.label || short(row.address)}
                                  </a>
                                </td>
                                <td className="num">
                                  {row.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} {row.asset}
                                </td>
                                <td className="num" style={{ color: "var(--faint)" }}>{row.count}x · {clock(row.last)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <p className="note">{dossier.note}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="pn" aria-labelledby="leads">
        <div className="pn-head">
          <div>
            <h2 id="leads">KYC leads</h2>
            <p>Funds that reached a labelled endpoint, newest first.</p>
          </div>
          <span className="chip">{data.leadCount} total</span>
        </div>
        {data.leads.length === 0 ? (
          <div className="empty">
            <b>No leads yet.</b>
            Track a wallet and label an exchange endpoint. A lead appears when a matching flow arrives.
          </div>
        ) : (
          <div className="tbl-wrap" style={{ maxHeight: 380, overflowY: "auto" }}>
            <table className="tbl">
              <thead>
                <tr><th>Time</th><th>Hop</th><th>Route</th><th className="num">Amount</th></tr>
              </thead>
              <tbody>
                {data.leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className={selected?.id === lead.id ? "sel" : ""}
                    onClick={() => setSelectedId(lead.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(lead.id);
                      }
                    }}
                    tabIndex={0}
                    aria-selected={selected?.id === lead.id}
                    style={{ cursor: "pointer" }}
                  >
                    <td className="mono">{clock(lead.detected_at)}</td>
                    <td><span className="badge green" style={{ margin: 0 }}>Hop {lead.hop}</span></td>
                    <td>
                      <span className="lbl">{short(lead.root_wallet)} → {lead.to_label || short(lead.to_addr)}</span>
                      <span className="sub mono">{short(lead.from_addr)} → {short(lead.to_addr)}</span>
                    </td>
                    <td className="num">{amount(lead)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected ? (
        <section className="pn" aria-labelledby="evidence">
          <div className="pn-head"><h2 id="evidence">Selected lead · evidence path</h2></div>
          <div className="pn-body" style={{ display: "grid", gap: 16 }}>
            <div className="chips" style={{ alignItems: "center" }}>
              {path.map((node, index) => (
                <span key={`${node.address}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span className="hov" style={{ border: "1px solid var(--line2)", borderRadius: 12, padding: "10px 14px", background: "#050505", display: "grid", gap: 3 }}>
                    <span className="eyebrow" style={{ margin: 0, fontSize: 10.5 }}>Hop {node.hop}</span>
                    <span className="lbl">{node.label || short(node.address)}</span>
                    <span className="mono" style={{ color: "var(--faint)", fontSize: 12 }}>{short(node.address)}</span>
                  </span>
                  {index < path.length - 1 ? <span style={{ color: "var(--blue2)" }}>→</span> : null}
                </span>
              ))}
            </div>
            <div className="banner" style={{ borderColor: "rgba(231,196,138,.4)", background: "rgba(231,196,138,.07)" }}>
              <p className="eyebrow" style={{ margin: 0, color: "var(--gold)" }}>Proposed next step</p>
              <p style={{ marginTop: 6 }}>
                Prepare a KYC request package for {selected.to_label || short(selected.to_addr)} with transaction hash{" "}
                <span className="mono">{selected.tx_hash}</span>. Perseus does not send it.
              </p>
            </div>
            <a href={explorerTx(selected.chain, selected.tx_hash)} target="_blank" rel="noreferrer" className="addr" style={{ color: "var(--blue-soft)" }}>
              {selected.tx_hash} ↗
            </a>
          </div>
        </section>
      ) : null}
    </>
  );
}
