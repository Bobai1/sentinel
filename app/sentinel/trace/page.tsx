import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AppHead } from "@/components/perseus/app-head";
import { TraceConsole } from "@/components/sentinel/trace-console";
import {
  countLeads,
  getHops,
  getKycEndpoints,
  getState,
  getTrackedWallets,
  readFlows,
} from "@/lib/sentinel/database";
import type { TraceSnapshot } from "@/lib/sentinel/types";

export const metadata: Metadata = {
  title: "Sentinel Trace — Wallet Tracking & KYC Leads",
  description: "Track wallets, follow fund flows across hops, and flag arrivals at KYC-able endpoints.",
  robots: { index: false, follow: false },
};

function snapshot(): TraceSnapshot {
  return {
    chain: "ethereum" as const,
    tronLastBlock: Number(getState("tronLastBlock") || "0"),
    wallets: getTrackedWallets(),
    endpoints: getKycEndpoints(),
    leads: readFlows(60, true),
    flows: readFlows(80),
    activeHops: getHops().length,
    leadCount: countLeads(),
    traceError: getState("traceError") ?? "",
  };
}

async function TraceData() {
  await connection();
  return <TraceConsole initial={snapshot()} />;
}

export default function SentinelTracePage() {
  return (
    <main className="px app">
      <AppHead
        eyebrow="Sentinel · Wallet tracing"
        title="Wallet tracing"
        lede="Follows ETH, TRX and stablecoin outflows from the wallets you add across up to three hops, so investigators get a lead when funds land at an address labelled as an exchange, custodian or OTC desk."
      >
        <Link href="/sentinel/live" className="btn dark">Open live detector</Link>
        <Link href="/sentinel" className="btn ghost">About Sentinel</Link>
      </AppHead>
      <div className="ap-body">
        <Suspense fallback={<div className="pn"><div className="empty">Loading tracer…</div></div>}>
          <TraceData />
        </Suspense>
        <p className="note">
          Hop addresses are retained for roughly 2.5 hours of blocks. Tracked wallets and endpoints can also be seeded on
          boot with SENTINEL_WATCHED_ADDRESSES and SENTINEL_KYC_ENDPOINTS.
        </p>
      </div>
    </main>
  );
}
