"use client";

import { useEffect, useRef, useState } from "react";
import { Count } from "@/components/perseus/fx";
import { plainAction } from "@/components/sentinel/format";
import type { SentinelSnapshot } from "@/lib/sentinel/types";

function short(address: string) {
  if (!address || address === "(contract creation)") return address;
  return `${address.slice(0, 8)}…${address.slice(-6)}`;
}

function clock(iso: string) {
  return iso.length >= 19 ? iso.slice(11, 19) : "—";
}

const SEV_CLASS: Record<string, string> = { high: "high", medium: "med", low: "low" };

export function LiveConsole({ initial }: { initial: SentinelSnapshot }) {
  const [data, setData] = useState(initial);
  const [selectedId, setSelectedId] = useState<string | null>(initial.alerts[0]?.id ?? null);
  const [lastPoll, setLastPoll] = useState("");
  const [paused, setPaused] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const known = useRef<Set<string>>(new Set(initial.alerts.map((a) => a.id)));

  useEffect(() => {
    if (paused) return;
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/sentinel/events", { cache: "no-store" });
        if (!response.ok) return;
        const next = (await response.json()) as SentinelSnapshot;
        if (!active) return;
        const added = next.alerts.filter((a) => !known.current.has(a.id)).map((a) => a.id);
        added.forEach((id) => known.current.add(id));
        setFresh(new Set(added));
        setData(next);
        setLastPoll(new Date().toISOString().slice(11, 19));
      } catch {
        // Keep the last good snapshot on a transient network error.
      }
    };
    const id = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [paused]);

  const selected = data.alerts.find((alert) => alert.id === selectedId) ?? data.alerts[0];
  const running = data.state.status === "running";
  const highCount = data.alerts.filter((a) => a.severity === "high").length;

  return (
    <>
      <div className="kpis reveal">
        <div className="kpi">
          <b>#{data.state.lastBlock.toLocaleString("en-US")}</b>
          <span>Latest block</span>
        </div>
        <div className="kpi"><Count value={data.state.blocksScanned} /><span>Blocks scanned</span></div>
        <div className="kpi"><Count value={data.state.txScanned} /><span>Transactions read</span></div>
        <div className="kpi"><Count value={data.total} /><span>Alerts stored</span></div>
        <div className={"kpi" + (highCount > 0 ? " hot" : "")}><Count value={highCount} /><span>High severity (visible)</span></div>
      </div>

      {data.state.lastError ? (
        <div className="banner err" role="alert">Last RPC error: {data.state.lastError}</div>
      ) : null}

      <div className="cols wide-l">
        <section className="pn" aria-labelledby="stream">
          <div className="pn-head">
            <div>
              <h2 id="stream">Alert stream</h2>
              <p>Ethereum mainnet. Polling public RPC for new blocks, newest first.</p>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <span className={"live-state" + (paused || !running ? " paused" : "")}>
                <span className="live-dot" aria-hidden="true" />
                {paused ? "Feed paused" : running ? "Detector running" : data.state.status}
                {" · "}
                {lastPoll ? `updated ${lastPoll}` : `last scan ${clock(data.state.lastRunAt)}`}
              </span>
              <button type="button" className="btn dark sm" onClick={() => setPaused((v) => !v)}>
                {paused ? "Resume feed" : "Pause feed"}
              </button>
            </div>
          </div>
          {data.alerts.length === 0 ? (
            <div className="empty">
              <b>No alerts yet.</b>
              The detector is watching new blocks. Alerts appear here as they are found.
            </div>
          ) : (
            <div className="tbl-wrap" style={{ maxHeight: 640, overflowY: "auto" }}>
              <table className="tbl stack">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Severity</th>
                    <th>Kind</th>
                    <th>From → To</th>
                    <th className="num">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {data.alerts.map((alert) => (
                    <tr
                      key={alert.id}
                      className={(selected?.id === alert.id ? "sel " : "") + (fresh.has(alert.id) ? "fresh" : "")}
                      onClick={() => setSelectedId(alert.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(alert.id);
                        }
                      }}
                      tabIndex={0}
                      aria-selected={selected?.id === alert.id}
                      style={{ cursor: "pointer" }}
                    >
                      <td className="mono tm">{clock(alert.detected_at)}</td>
                      <td className="sv"><span className={`sev ${SEV_CLASS[alert.severity] ?? "low"}`}>{alert.severity}</span></td>
                      <td className="mono kd">{alert.kind}</td>
                      <td className="mono rt">{short(alert.from_addr)} → {short(alert.to_addr)}</td>
                      <td className="num vl">{alert.value_eth > 0 ? `${alert.value_eth.toFixed(2)} ETH` : `block ${alert.block_number}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div style={{ display: "grid", gap: 24, minWidth: 0 }}>
          <section className="pn" aria-labelledby="sel">
            <div className="pn-head"><h2 id="sel">Selected alert</h2></div>
            {selected ? (
              <div className="pn-body" style={{ display: "grid", gap: 14 }}>
                <div>
                  <h3 style={{ font: "500 20px/1.2 var(--head)", textTransform: "capitalize" }}>{selected.kind.replace(/_/g, " ")}</h3>
                  <p className="note" style={{ marginTop: 4 }}>
                    Block {selected.block_number} · {clock(selected.detected_at)} · {selected.severity} severity
                  </p>
                </div>
                <p style={{ color: "rgba(255,255,255,.88)", fontSize: 14.5, lineHeight: 1.45 }}>{selected.detail}</p>
                <div className="banner" style={{ borderColor: "rgba(231,196,138,.4)", background: "rgba(231,196,138,.07)" }}>
                  <p className="eyebrow" style={{ margin: 0, color: "var(--gold)" }}>Proposed response</p>
                  <p style={{ marginTop: 6 }}>{plainAction(selected.proposed_action)}</p>
                </div>
                <div className="banner">
                  <p className="eyebrow" style={{ margin: 0 }}>Simulation</p>
                  <p style={{ marginTop: 6, color: "var(--muted)" }}>{plainAction(selected.simulated_result)}</p>
                </div>
                <dl className="dl">
                  <div><dt>From</dt><dd className="mono">{short(selected.from_addr)}</dd></div>
                  <div><dt>To</dt><dd className="mono">{short(selected.to_addr)}</dd></div>
                </dl>
                <a
                  href={`https://etherscan.io/tx/${selected.tx_hash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="addr"
                  style={{ color: "var(--blue-soft)" }}
                >
                  {selected.tx_hash} ↗
                </a>
              </div>
            ) : (
              <div className="empty">No alert selected.</div>
            )}
          </section>

          <section className="pn" aria-labelledby="safe">
            <div className="pn-head"><h2 id="safe">How this stays safe</h2></div>
            <div className="pn-body" style={{ display: "grid", gap: 10, color: "var(--muted)", fontSize: 14.5, lineHeight: 1.4 }}>
              <p>Detection reads public chain data only.</p>
              <p>Responses are proposed and simulated in text, never signed or broadcast.</p>
              <p>No private keys are loaded anywhere in this process.</p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
