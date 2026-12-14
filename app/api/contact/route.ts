import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { serviceLabel, validateContact, type ContactFields } from "@/lib/perseus/contact";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 5;

type RateGlobal = typeof globalThis & { perseusContactHits?: Map<string, number[]> };
const rateGlobal = globalThis as RateGlobal;

function clientIp(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function allowed(ip: string) {
  const now = Date.now();
  const hits = rateGlobal.perseusContactHits ?? new Map<string, number[]>();
  rateGlobal.perseusContactHits = hits;
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_PER_IP) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, stamps] of hits) {
      const fresh = stamps.filter((stamp) => now - stamp < WINDOW_MS);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }
  return true;
}

function asFields(value: unknown): ContactFields | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const fields = ["name", "email", "company", "serviceInterest", "message"] as const;
  const result = {} as ContactFields;
  for (const field of fields) {
    const item = record[field];
    if (typeof item !== "string") return null;
    result[field] = item;
  }
  return result;
}

function singleLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
      if (host && new URL(origin).host !== host) {
        return NextResponse.json({ error: "Cross-origin submissions are not accepted." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid origin." }, { status: 400 });
    }
  }

  if (!allowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Expected application/json." }, { status: 415 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const fields = asFields(payload);
  if (!fields) {
    return NextResponse.json({ error: "Name, email, company, serviceInterest, and message are required." }, { status: 400 });
  }

  const errors = validateContact(fields);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Check the form and try again.", errors }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email delivery is not configured (RESEND_API_KEY is missing). Use the mailto draft." },
      { status: 503 },
    );
  }

  const to = process.env.CONTACT_TO || "security@perseus.ltd";
  const from = process.env.CONTACT_FROM || "Perseus Website <security@perseus.ltd>";
  const name = singleLine(fields.name);
  const email = singleLine(fields.email);
  const company = singleLine(fields.company);
  const interest = fields.serviceInterest.trim();
  const label = serviceLabel(interest);
  const message = fields.message.trim();
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Company: ${company}`,
    `Service: ${label}`,
    "",
    message,
  ].join("\n");

  const idempotencyKey = createHash("sha256")
    .update(`${email}\n${interest}\n${message}`)
    .digest("hex")
    .slice(0, 64);

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Perseus inquiry — ${label}`,
        text,
      }),
    });
  } catch (error) {
    console.error("[contact] resend request failed", error instanceof Error ? error.message : "network");
    return NextResponse.json({ error: "The message could not be sent." }, { status: 502 });
  }

  if (!response.ok) {
    console.error("[contact] resend rejected the message", response.status);
    return NextResponse.json({ error: "The message could not be sent." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
