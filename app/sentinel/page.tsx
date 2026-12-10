import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { AppHead } from "@/components/perseus/app-head";
import { Count } from "@/components/perseus/fx";
import { sentinelCapabilities } from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Sentinel — Perseus",
    description:
      "Sentinel watches Ethereum and Tron wallets, follows funds across hops and flags arrivals at labelled exchange endpoints.",
    path: "/sentinel",
  }),
};

const audience = [
  { title: "Incident responders", body: "Trace funds out of a compromised wallet while the attack is still moving." },
  { title: "Exchange compliance teams", body: "See when traced funds reach your deposit addresses." },
  { title: "Investigators and recovery teams", body: "Keep a labelled list of services and a record of every hop." },
];

export default function SentinelPage() {
  return (
    <main className="px app">
      <AppHead
        eyebrow="Perseus Intel · Wallet tracing"
        title="Sentinel"
        lede="Sentinel watches the Ethereum and Tron wallets you track, follows their funds across hops and flags arrivals at labelled exchange endpoints, for responders, compliance teams and investigators."
      >
        <Link href="/contact?service=sentinel" className="btn light">Request access</Link>
        <Link href="/sentinel/live" className="btn dark">Open the console</Link>
      </AppHead>

      <div className="ap-body">
        <div className="kpis reveal">
          <div className="kpi"><Count value={2} /><span>Chains: Ethereum and Tron</span></div>
          <div className="kpi"><Count value={sentinelCapabilities.length} /><span>Capabilities</span></div>
          <div className="kpi"><Count value={0} /><span>Keys loaded</span></div>
          <div className="kpi"><Count value={0} /><span>Transactions broadcast</span></div>
        </div>

        <section aria-labelledby="who">
          <div className="sec-head" style={{ marginBottom: 16 }}>
            <p className="eyebrow">Who it is for</p>
            <h2 id="who" style={{ font: "500 clamp(22px,2.2vw,30px)/1.1 var(--head)", letterSpacing: "-.03em" }}>Teams that follow stolen or suspicious funds</h2>
          </div>
          <div className="cap-grid">
            {audience.map((a) => (
              <div key={a.title} className="cap hov reveal">
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="get">
          <div className="sec-head" style={{ marginBottom: 16 }}>
            <p className="eyebrow">What you get</p>
            <h2 id="get" style={{ font: "500 clamp(22px,2.2vw,30px)/1.1 var(--head)", letterSpacing: "-.03em" }}>Six tools in one console</h2>
          </div>
          <div className="cap-grid">
            {sentinelCapabilities.map((item, i) => (
              <div key={item.title} className="cap hov reveal">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="pn reveal" aria-labelledby="path">
          <div className="pn-head">
            <div>
              <h2 id="path">How a trace works</h2>
              <p>Example path. Each hop is followed until funds reach an address you labelled.</p>
            </div>
            <span className="chip"><span className="live-dot" aria-hidden="true" />Example</span>
          </div>
          <div className="path" role="img" aria-label="Example path: tracked wallet to hop address to hop address to labelled exchange endpoint">
            <div className="pn-node" style={{ "--i": 0 } as CSSProperties}><b>Tracked wallet</b><span>The address you add</span></div>
            <div className="link" aria-hidden="true"><i /><i /></div>
            <div className="pn-node" style={{ "--i": 1 } as CSSProperties}><b>Hop 1</b><span>First recipient</span></div>
            <div className="link" aria-hidden="true"><i /><i /></div>
            <div className="pn-node" style={{ "--i": 2 } as CSSProperties}><b>Hop 2</b><span>Next recipient</span></div>
            <div className="link" aria-hidden="true"><i /><i /></div>
            <div className="pn-node end" style={{ "--i": 3 } as CSSProperties}><b>Labelled endpoint</b><span>Becomes a KYC lead</span></div>
          </div>
        </section>

        <section className="cols">
          <div className="pn reveal">
            <div className="pn-head"><h2>Ethereum</h2></div>
            <div className="pn-body">
              <p className="sec-sub">New blocks from a configurable JSON-RPC endpoint. Detections cover large native transfers, unlimited approvals, watched addresses and funded contract deployments.</p>
            </div>
          </div>
          <div className="pn reveal">
            <div className="pn-head"><h2>Tron</h2></div>
            <div className="pn-body">
              <p className="sec-sub">Blocks and TRC-20 transfers via TronGrid, plus a historical backtrace and the same hop-following used on Ethereum.</p>
            </div>
          </div>
        </section>

        <section className="pn reveal" aria-labelledby="access">
          <div className="pn-head"><h2 id="access">Access</h2></div>
          <div className="pn-body" style={{ display: "grid", gap: 16, justifyItems: "start" }}>
            <p className="sec-sub" style={{ maxWidth: 680 }}>
              Sentinel is available by request. The live and trace consoles hold client watchlists and leads, so they sit behind a password. Pricing is shared when you request access.
            </p>
            <div className="ap-actions" style={{ marginTop: 0 }}>
              <Link href="/contact?service=sentinel" className="btn light">Request access</Link>
              <Link href="/sentinel/login" className="btn ghost">Already have a password? Sign in</Link>
            </div>
            <p className="note">One process stores alerts in SQLite and serves this site. Polling intervals are set with SENTINEL_POLL_MS and SENTINEL_TRON_POLL_MS. Set SENTINEL_DETECTOR=0 to leave the consoles up without polling.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
