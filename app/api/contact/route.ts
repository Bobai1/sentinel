import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { contactServices, SITE } from "@/lib/perseus/content";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 8;
const hits = new Map<string, number[]>();
const allowedServices = new Set(contactServices.map((item) => item.value));

type Payload = {
  name: string;
  email: string;
  company: string;
  serviceInterest: string;
  message: string;
};

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, stamps] of hits) {
      const fresh = stamps.filter((ts) => now - ts < WINDOW_MS);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }
  return false;
}

function field(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function validate(body: unknown): { ok: true; value: Payload } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Expected a JSON object." };
  const record = body as Record<string, unknown>;
  const name = field(record.name, 120);
  const email = field(record.email, 320);
  const company = field(record.company, 160);
  const serviceInterest = field(record.serviceInterest, 80);
  const message = field(record.message, 5000);

  if (name.length < 2) return { ok: false, error: "Name must be at least 2 characters." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Invalid email address." };
  if (company.length < 2) return { ok: false, error: "Company name must be at least 2 characters." };
  if (!allowedServices.has(serviceInterest)) return { ok: false, error: "Please select a service." };
  if (message.length < 10) return { ok: false, error: "Message must be at least 10 characters." };

  return { ok: true, value: { name, email, company, serviceInterest, message } };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function serviceLabel(id: string) {
  return contactServices.find((item) => item.value === id)?.label ?? id;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > 20_000) {
    return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  }

  if (limited(clientIp(request))) {
    return NextResponse.json(
      { error: `Too many messages from this network. Email ${SITE.email} directly.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = validate(body);
  if (parsed.ok === false) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email delivery is not configured. Set RESEND_API_KEY to send contact form messages." },
      { status: 503 },
    );
  }

  const to = (process.env.CONTACT_TO?.trim() || SITE.email).replace(/[\r\n]/g, "");
  const from = (process.env.CONTACT_FROM?.trim() || "Perseus Website <security@perseus.ltd>").replace(/[\r\n]/g, "");
  const value = parsed.value;
  const label = serviceLabel(value.serviceInterest);
  const subject = `Perseus inquiry — ${label}`.replace(/[\r\n]/g, " ");
  const text = [
    `Name: ${value.name}`,
    `Email: ${value.email}`,
    `Company: ${value.company}`,
    `Service: ${label}`,
    "",
    value.message,
  ].join("\n");
  const html = `<p><strong>Name:</strong> ${escapeHtml(value.name)}<br><strong>Email:</strong> ${escapeHtml(value.email)}<br><strong>Company:</strong> ${escapeHtml(value.company)}<br><strong>Service:</strong> ${escapeHtml(label)}</p><p>${escapeHtml(value.message).replace(/\n/g, "<br>")}</p>`;
  const idempotencyKey = `contact/${createHash("sha256").update(text).digest("hex")}`;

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
        reply_to: [value.email],
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return NextResponse.json({ error: "Email delivery failed before the provider responded." }, { status: 502 });
  }

  const result = (await response.json().catch(() => null)) as { message?: string; id?: string } | null;
  if (!response.ok) {
    const message = result && typeof result.message === "string" ? result.message : "Email delivery failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  return NextResponse.json({ ok: true, id: result?.id ?? null });
}
