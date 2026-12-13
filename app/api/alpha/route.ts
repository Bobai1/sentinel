import { NextResponse } from "next/server";
import { validateAlpha, type AlphaFields } from "@/lib/perseus/alpha";
import { markWelcomeSent, recordSignup } from "@/lib/perseus/alpha-store";
import { welcomeEmail } from "@/lib/perseus/alpha-email";
import { SITE } from "@/lib/perseus/site";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 5;

type RateGlobal = typeof globalThis & { perseusAlphaHits?: Map<string, number[]> };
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
  const hits = rateGlobal.perseusAlphaHits ?? new Map<string, number[]>();
  rateGlobal.perseusAlphaHits = hits;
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

function asFields(value: unknown): AlphaFields | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const fields = ["email", "name", "company"] as const;
  const result = {} as AlphaFields;
  for (const field of fields) {
    const item = record[field] ?? "";
    if (typeof item !== "string") return null;
    result[field] = item;
  }
  return result;
}

function unsubscribeUrlFor(token: string) {
  return `${SITE.url}/api/alpha/unsubscribe?token=${token}`;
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
    return NextResponse.json({ error: "An email address is required." }, { status: 400 });
  }

  const errors = validateAlpha(fields);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Check the form and try again.", errors }, { status: 400 });
  }

  const email = fields.email.trim().toLowerCase();
  const name = fields.name.trim();
  const company = fields.company.trim();

  const signup = recordSignup({ email, name, company, source: "homepage-code-section" });

  // Already signed up and already sent — just acknowledge, don't re-send.
  if (signup.welcome_sent_at) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Signup is still recorded even if email delivery isn't configured.
    console.error("[alpha] RESEND_API_KEY is missing; signup recorded but no welcome email sent");
    return NextResponse.json({ ok: true });
  }

  const from = process.env.CONTACT_FROM || "Perseus Website <security@perseus.ltd>";
  const { subject, text } = welcomeEmail({ name, unsubscribeUrl: unsubscribeUrlFor(signup.unsubscribe_token) });

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `alpha-welcome-${signup.id}`,
      },
      body: JSON.stringify({ from, to: [email], subject, text }),
    });
    if (response.ok) {
      markWelcomeSent(email);
    } else {
      console.error("[alpha] resend rejected the welcome email", response.status);
    }
  } catch (error) {
    console.error("[alpha] resend request failed", error instanceof Error ? error.message : "network");
  }

  // Best-effort notification to the team; failure here must not fail the signup.
  const notifyTo = process.env.CONTACT_TO;
  if (notifyTo) {
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [notifyTo],
        subject: "New Perseus Code alpha signup",
        text: `${email}${name ? ` (${name})` : ""}${company ? ` — ${company}` : ""}`,
      }),
    }).catch(() => {
      // Notification is a convenience; the signup itself already succeeded.
    });
  }

  return NextResponse.json({ ok: true });
}
