import Link from "next/link";
import { PageHeader } from "@/components/perseus/page-header";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata = pageMetadata({
  title: "Stablecoin risk screening — Perseus Compliance",
  description:
    "USDT and USDC freeze-event monitoring and deposit screening for payment gateways, OTC desks, exchangers and ATM operators. Check a deposit before you credit it.",
  path: "/compliance",
});

const endpoints = [
  {
    method: "GET / POST",
    path: "/api/sentinel/compliance/check",
    detail: "Screen an address. Send address and chain (ethereum | tron) with Authorization: Bearer <key>.",
  },
  {
    method: "POST",
    path: "/api/sentinel/compliance/check",
    detail: "JSON body: { \"address\": \"0x…\", \"chain\": \"ethereum\" }. Returns decision, score, reasons and hop evidence.",
  },
];

export default function CompliancePage() {
  return (
    <>
      <PageHeader
        kicker="Perseus Compliance"
        title="Know who you are paying."
        lede="USDT and USDC freeze events, sanctions lists and taint-path tracing in one check. What payment desks need, without an enterprise contract."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="panel p-6">
            <h2 className="text-xl font-semibold tracking-tight">Freeze events</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Real-time monitoring of USDT AddedBlackList, RemovedBlackList and DestroyedBlackFunds, plus USDC
              Blacklisted on Ethereum and Tron.
            </p>
          </div>
          <div className="panel p-6">
            <h2 className="text-xl font-semibold tracking-tight">Shared intelligence</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Freeze events combined with sanctions addresses, known scam clusters and labelled exchange endpoints.
            </p>
          </div>
          <div className="panel p-6">
            <h2 className="text-xl font-semibold tracking-tight">Taint scoring</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Incoming funds scored across one to three hops using Sentinel tracing. Paths from a frozen or sanctioned
              address get flagged before you credit.
            </p>
          </div>
        </div>

        <h2 className="display mt-16 text-3xl">Screen a deposit</h2>
        <p className="mt-3 max-w-2xl text-muted">
          One API call returns a decision you can act on: allow, review or block — with the evidence behind it.
        </p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-line">
          {endpoints.map((endpoint) => (
            <div key={endpoint.path + endpoint.method} className="border-b border-line p-5 last:border-0">
              <p className="font-mono text-sm text-accent">{endpoint.method} {endpoint.path}</p>
              <p className="mt-2 text-sm text-muted">{endpoint.detail}</p>
            </div>
          ))}
        </div>
        <pre className="mt-6 overflow-x-auto rounded-2xl border border-line bg-inset p-5 text-xs text-text">{`curl -H "Authorization: Bearer YOUR_KEY" \\
  "https://perseus.ltd/api/sentinel/compliance/check?address=0x...&chain=ethereum"

{
  "decision": "review",
  "score": 55,
  "reasons": ["Funds arrived via 2 hops from a flagged address"],
  "hops": [{ "from": "0x...", "hop": 2, "txHash": "0x..." }],
  "usage": { "checks_used": 12, "checks_limit": 1000 }
}`}</pre>

        <h2 className="display mt-16 text-3xl">Pricing that fits small operators</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="panel p-6">
            <h3 className="text-xl font-semibold">Metered</h3>
            <p className="mt-2 text-sm text-muted">Pay per check. No minimum, no sales call. Ideal when deposit volume varies.</p>
          </div>
          <div className="panel p-6">
            <h3 className="text-xl font-semibold">Monthly</h3>
            <p className="mt-2 text-sm text-muted">A fixed allowance with alerting on your own addresses. Predictable cost, sticky revenue.</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact?service=compliance" className="btn btn-primary">
            Request access
          </Link>
          <Link href="/sentinel" className="btn btn-ghost">
            Explore Sentinel
          </Link>
        </div>
      </section>
    </>
  );
}
