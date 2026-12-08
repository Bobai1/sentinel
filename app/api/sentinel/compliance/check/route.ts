import { NextResponse, connection } from "next/server";
import { createHash } from "node:crypto";
import { assessAddress, complianceKeyHash } from "@/lib/sentinel/compliance";
import { getComplianceClientByKeyHash, recordCheck, type Chain } from "@/lib/sentinel/database";

const ETH_ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const TRON_ADDRESS = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

function clientFromRequest(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const query = new URL(request.url).searchParams.get("key") ?? "";
  const key = bearer || query;
  if (!key) return null;
  return getComplianceClientByKeyHash(complianceKeyHash(key));
}

async function handle(request: Request, method: "GET" | "POST") {
  await connection();
  const client = clientFromRequest(request);
  if (!client) {
    return NextResponse.json(
      { error: "A valid API key is required. Send it as Authorization: Bearer <key>." },
      { status: 401 },
    );
  }
  if (client.checks_used >= client.checks_limit) {
    return NextResponse.json(
      { error: "Check quota exhausted. Contact us to upgrade your plan.", plan: client.plan, checks_limit: client.checks_limit, checks_used: client.checks_used },
      { status: 429 },
    );
  }

  const url = new URL(request.url);
  let address = (url.searchParams.get("address") ?? "").trim();
  let chainParam = (url.searchParams.get("chain") ?? "ethereum").trim().toLowerCase();
  if (method === "POST") {
    try {
      const body = (await request.json()) as { address?: string; chain?: string };
      address = String(body.address ?? address).trim();
      chainParam = String(body.chain ?? chainParam).trim().toLowerCase();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  }

  const chain: Chain = chainParam === "tron" ? "tron" : "ethereum";
  const valid = chain === "tron" ? TRON_ADDRESS.test(address) : ETH_ADDRESS.test(address);
  if (!valid) {
    return NextResponse.json({ error: `Invalid ${chain} address` }, { status: 400 });
  }

  const assessment = assessAddress(address, chain);
  recordCheck(client.id, assessment.address, chain, assessment.decision, assessment.score);

  return NextResponse.json(
    {
      ...assessment,
      usage: {
        plan: client.plan,
        checks_used: client.checks_used + 1,
        checks_limit: client.checks_limit,
      },
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export function GET(request: Request) {
  return handle(request, "GET");
}

export function POST(request: Request) {
  return handle(request, "POST");
}
