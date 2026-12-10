import Link from "next/link";
import { AppHead } from "@/components/perseus/app-head";
import { Count } from "@/components/perseus/fx";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata = pageMetadata({
  title: "Stablecoin risk screening — Perseus Compliance",
  description:
    "USDT and USDC freeze-event monitoring and deposit screening for payment gateways, OTC desks, exchangers and ATM operators. Check a deposit before you credit it.",
  path: "/compliance",
});

const audience = [
  { title: "Payment gateways", body: "Screen each incoming deposit before you credit the customer." },
  { title: "OTC desks and exchangers", body: "Check the counterparty address before you settle." },
  { title: "ATM operators", body: "Block frozen or flagged addresses at the point of sale." },
];

const features = [
  {
    title: "Freeze events",
    body: "Real-time monitoring of USDT AddedBlackList, RemovedBlackList and DestroyedBlackFunds, plus USDC Blacklisted on Ethereum and Tron.",
  },
  {
    title: "Shared intelligence",
    body: "Freeze events combined with sanctions addresses, known scam clusters and labelled exchange endpoints.",
  },
  {
    title: "Taint scoring",
    body: "Incoming funds scored across one to three hops using Sentinel tracing. Paths from a frozen or sanctioned address get flagged before you credit.",
  },
];

const endpoints = [
  {
    method: "GET / POST",
    path: "/api/sentinel/compliance/check",
    detail: "Screen an address. Send address and chain (ethereum | tron) with Authorization: Bearer <key>.",
  },
  {
    method: "POST",
    path: "/api/sentinel/compliance/check",
    detail: 'JSON body: { "address": "0x…", "chain": "ethereum" }. Returns decision, score, reasons and hop evidence.',
  },
];

const heading = { font: "500 clamp(22px,2.2vw,30px)/1.1 var(--head)", letterSpacing: "-.03em" } as const;

export default function CompliancePage() {
  return (
    <main className="px app">
      <AppHead
        eyebrow="Perseus Intel · Compliance"
        title="Stablecoin risk screening"
        lede="Checks an address against USDT and USDC freeze events, sanctions lists and fund paths in one API call, so payment gateways, OTC desks, exchangers and ATM operators can decide before they credit a deposit."
        safe={false}
      >
        <Link href="/contact?service=compliance" className="btn light">Request access</Link>
        <Link href="/sentinel" className="btn dark">Explore Sentinel</Link>
      </AppHead>

      <div className="ap-body">
        <div className="kpis reveal">
          <div className="kpi"><Count value={2} /><span>Stablecoins: USDT and USDC</span></div>
          <div className="kpi"><Count value={2} /><span>Chains: Ethereum and Tron</span></div>
          <div className="kpi"><Count value={3} /><span>Hops of taint scoring</span></div>
          <div className="kpi"><Count value={3} /><span>Decisions: allow, review, block</span></div>
        </div>

        <section aria-labelledby="who">
          <div className="sec-head" style={{ marginBottom: 16 }}>
            <p className="eyebrow">Who it is for</p>
            <h2 id="who" style={heading}>Teams that take stablecoin deposits</h2>
          </div>
          <div className="cap-grid c3">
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
            <h2 id="get" style={heading}>Three signals behind every decision</h2>
          </div>
          <div className="cap-grid c3">
            {features.map((f, i) => (
              <div key={f.title} className="cap hov reveal">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cols wide-l" aria-labelledby="api">
          <div className="pn reveal">
            <div className="pn-head">
              <div>
                <h2 id="api">Screen a deposit</h2>
                <p>One API call returns allow, review or block, with the evidence behind it.</p>
              </div>
            </div>
            <div className="tbl-wrap">
              <table className="tbl">
                <tbody>
                  {endpoints.map((endpoint) => (
                    <tr key={endpoint.path + endpoint.method}>
                      <td>
                        <span className="mono" style={{ color: "var(--blue-soft)" }}>{endpoint.method} {endpoint.path}</span>
                        <span className="sub" style={{ whiteSpace: "normal" }}>{endpoint.detail}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pn-body">
              <p className="eyebrow">Example request and response</p>
              <pre className="code">{`curl -H "Authorization: Bearer YOUR_KEY" \\
  "https://perseus.ltd/api/sentinel/compliance/check?address=0x...&chain=ethereum"

{
  "decision": "review",
  "score": 55,
  "reasons": ["Funds arrived via 2 hops from a flagged address"],
  "hops": [{ "from": "0x...", "hop": 2, "txHash": "0x..." }],
  "usage": { "checks_used": 12, "checks_limit": 1000 }
}`}</pre>
            </div>
          </div>

          <div className="pn reveal">
            <div className="pn-head"><h2>Decisions</h2></div>
            <div className="pn-body" style={{ display: "grid", gap: 12 }}>
              <div className="banner ok hov"><b>Allow</b><span className="sub" style={{ color: "inherit", opacity: 0.8 }}>No flagged address on the path. Credit the deposit.</span></div>
              <div className="banner hov" style={{ borderColor: "rgba(231,196,138,.45)", background: "rgba(231,196,138,.07)", color: "var(--gold)" }}><b>Review</b><span className="sub" style={{ color: "inherit", opacity: 0.8 }}>Funds touched a flagged address within the hop limit. Check the evidence.</span></div>
              <div className="banner err hov"><b>Block</b><span className="sub" style={{ color: "inherit", opacity: 0.8 }}>The address is frozen or sanctioned. Do not credit.</span></div>
            </div>
          </div>
        </section>

        <section aria-labelledby="pricing">
          <div className="sec-head" style={{ marginBottom: 16 }}>
            <p className="eyebrow">Pricing</p>
            <h2 id="pricing" style={heading}>Two ways to pay</h2>
          </div>
          <div className="plans">
            <div className="plan hov reveal">
              <h3>Metered</h3>
              <p>Pay per check. No minimum, no sales call. Ideal when deposit volume varies.</p>
            </div>
            <div className="plan hov reveal">
              <h3>Monthly</h3>
              <p>A fixed allowance with alerting on your own addresses. Predictable cost.</p>
            </div>
          </div>
          <p className="note" style={{ marginTop: 12 }}>Pricing is shared when you request access.</p>
          <div className="ap-actions">
            <Link href="/contact?service=compliance" className="btn light">Request access</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
