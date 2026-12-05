import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Sentinel — read-only on-chain monitoring",
  description:
    "Sentinel watches Ethereum and Tron for fund flows involving tracked wallets, follows those flows across hops, and flags arrivals at labelled exchange endpoints as KYC leads. Read-only: no keys are loaded and nothing is broadcast.",
  path: "/sentinel",
});

export default function SentinelPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="kicker">Sentinel</p>
          <h1 className="display mt-4 max-w-3xl text-4xl sm:text-5xl">
            Read-only monitoring for Ethereum and Tron.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Sentinel watches fund flows involving tracked wallets, follows those flows across hops,
            and flags arrivals at labelled exchange endpoints as KYC leads. The live dashboard and
            the wallet tracer read the same record the detector writes. No keys are loaded and no
            transactions are broadcast.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sentinel/live" className="btn btn-primary">
              Open live dashboard
            </Link>
            <Link href="/sentinel/trace" className="btn btn-ghost">
              Trace a wallet
            </Link>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="panel p-6">
            <h2 className="text-xl font-semibold">Live dashboard</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Ethereum and Tron detections as the detector records them: blocks scanned, alerts, and
              the last error if a provider is unavailable.
            </p>
            <Link href="/sentinel/live" className="text-link mt-4 inline-block text-sm font-semibold">
              Launch the live console
            </Link>
          </article>
          <article className="panel p-6">
            <h2 className="text-xl font-semibold">Wallet tracing</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Follow ETH, TRX, and stablecoin outflows for up to three hops. A flow that lands on a
              labelled exchange endpoint is recorded as a KYC lead. Tron backtrace and wallet
              dossiers sit on the same console.
            </p>
            <Link href="/sentinel/trace" className="text-link mt-4 inline-block text-sm font-semibold">
              Open the tracer
            </Link>
          </article>
        </div>
      </section>
    </>
  );
}
