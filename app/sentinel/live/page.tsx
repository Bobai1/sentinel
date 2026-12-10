import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AppHead } from "@/components/perseus/app-head";
import { LiveConsole } from "@/components/sentinel/live-console";
import { countAlerts, getState, readAlerts } from "@/lib/sentinel/database";
import type { SentinelSnapshot } from "@/lib/sentinel/types";

export const metadata: Metadata = {
  title: "Sentinel Live — Detector Console",
  description: "Live Ethereum threat detection with simulated response proposals.",
  robots: { index: false, follow: false },
};

function snapshot(): SentinelSnapshot {
  return {
    alerts: readAlerts(120),
    total: countAlerts(),
    state: {
      status: getState("status") ?? "stopped",
      lastBlock: Number(getState("lastBlock") || "0"),
      lastRunAt: getState("lastRunAt") ?? "",
      lastError: getState("lastError") ?? "",
      blocksScanned: Number(getState("blocksScanned") || "0"),
      txScanned: Number(getState("txScanned") || "0"),
    },
  };
}

async function LiveData() {
  await connection();
  return <LiveConsole initial={snapshot()} />;
}

export default function SentinelLivePage() {
  return (
    <main className="px app">
      <AppHead
        eyebrow="Sentinel · Live"
        title="Live detector"
        lede="Shows alerts from new Ethereum blocks as they arrive, so responders can spot risky approvals, large transfers and watched addresses at once."
      >
        <Link href="/sentinel/trace" className="btn light">Open wallet tracing</Link>
        <Link href="/sentinel" className="btn dark">About Sentinel</Link>
      </AppHead>
      <div className="ap-body">
        <Suspense fallback={<div className="pn"><div className="empty">Connecting to detector…</div></div>}>
          <LiveData />
        </Suspense>
        <p className="note">
          Detection rules: unlimited ERC-20 approvals, blanket NFT operator approvals, large ETH transfers, funded contract
          deployments, and operator-watched addresses. Thresholds are configurable with SENTINEL_MIN_ETH and
          SENTINEL_WATCHED_ADDRESSES.
        </p>
      </div>
    </main>
  );
}
