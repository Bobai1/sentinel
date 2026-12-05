import Link from "next/link";

const capabilities = [
  "Ethereum blocks over JSON-RPC, and Tron blocks plus TRC-20 transfers over TronGrid",
  "Large native transfers, unlimited approvals, watched addresses, and funded contract deployments on Ethereum",
  "ETH, TRX, and stablecoin outflows followed for up to three hops",
  "KYC lead alerts when a flow lands on a labelled exchange endpoint",
  "A live dashboard, a wallet tracing console, historical Tron backtrace, and wallet dossiers with funding sources and destinations",
];

function CapabilityList() {
  return (
    <ul className="mt-6 space-y-3">
      {capabilities.map((item) => (
        <li key={item} className="flex gap-3 text-muted">
          <span className="mt-1 text-accent" aria-hidden="true">
            ▸
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function SentinelProduct({ variant = "home" }: { variant?: "home" | "service" }) {
  if (variant === "service") {
    return (
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8" aria-labelledby="sentinel-service-heading">
        <div className="panel p-6 sm:p-10">
          <p className="kicker">The monitoring system</p>
          <h2 id="sentinel-service-heading" className="display mt-3 max-w-3xl text-3xl sm:text-4xl">
            Sentinel is the backbone of this service.
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
            Monitoring &amp; Bug Bounty Readiness runs on Sentinel, a read-only on-chain monitor for
            Ethereum and Tron. It watches fund flows involving tracked wallets, follows those flows
            across hops, and flags arrivals at labelled exchange endpoints as KYC leads. No keys are
            loaded and no transactions are broadcast.
          </p>
          <CapabilityList />
          <div className="mt-8">
            <Link href="/sentinel" className="btn btn-primary">
              Launch Sentinel
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="sentinel" className="border-y border-line bg-raised/30" aria-labelledby="sentinel-heading">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="kicker">Featured product</p>
          <h2 id="sentinel-heading" className="display mt-3 text-4xl">
            Sentinel
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Read-only on-chain monitoring for Ethereum and Tron, and the system behind Monitoring
            &amp; Bug Bounty Readiness.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Sentinel watches fund flows involving tracked wallets, follows those flows across hops,
            and flags arrivals at labelled exchange endpoints as KYC leads. No keys are loaded and
            no transactions are broadcast.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sentinel" className="btn btn-primary">
              Launch Sentinel
            </Link>
            <Link href="/services/monitoring" className="btn btn-ghost">
              Monitoring service
            </Link>
          </div>
        </div>
        <div className="panel p-6 sm:p-8 lg:col-span-7">
          <h3 className="font-semibold">What it does</h3>
          <CapabilityList />
        </div>
      </div>
    </section>
  );
}
