import type { Metadata } from "next";
import Link from "next/link";
import { sentinelCapabilities } from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Sentinel — Perseus",
    description:
      "Sentinel is Perseus's read-only on-chain monitor for Ethereum and Tron. It traces fund flows across hops and flags arrivals at labelled exchange endpoints.",
    path: "/sentinel",
  }),
};

export default function SentinelPage() {
  return (
    <article>
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="kicker">Product</p>
          <h1 className="display mt-4 text-5xl sm:text-6xl">Sentinel</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            A read-only on-chain monitor for Ethereum and Tron. Sentinel watches fund flows
            involving tracked wallets, follows those flows across hops, and flags arrivals at
            labelled exchange endpoints as KYC leads.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sentinel/live" className="btn btn-primary">
              Open live dashboard
            </Link>
            <Link href="/sentinel/trace" className="btn btn-ghost">
              Trace a wallet
            </Link>
          </div>
          <p className="mt-5 text-sm text-faint">
            No keys are loaded. No transactions are broadcast.
          </p>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <h2 className="text-2xl font-semibold tracking-tight">What it does</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {sentinelCapabilities.map((item) => (
            <li key={item.title} className="panel p-6">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-3">
          <div>
            <h2 className="font-semibold">Ethereum</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              New blocks from a configurable JSON-RPC endpoint. Detections cover large native
              transfers, unlimited approvals, watched addresses, and funded contract deployments.
            </p>
          </div>
          <div>
            <h2 className="font-semibold">Tron</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Blocks and TRC-20 transfers via TronGrid, plus a historical backtrace and the same
              hop-following used on Ethereum.
            </p>
          </div>
          <div>
            <h2 className="font-semibold">How it runs</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              One process stores alerts in SQLite and serves this site. Polling intervals are
              set with SENTINEL_POLL_MS and SENTINEL_TRON_POLL_MS. Set SENTINEL_DETECTOR=0 to
              leave the consoles up without polling.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
