#!/usr/bin/env node
/**
 * Sends the "alpha -> paying customer" conversion email to everyone on the Perseus Code alpha
 * list who hasn't unsubscribed and hasn't already received it. Not run automatically by anything
 * — Bobby runs this by hand when he's ready to make that push.
 *
 * Run it where the app's data directory and RESEND_API_KEY are available, e.g. inside the
 * running container:
 *   docker compose -f docker-compose.prod.yml exec api node scripts/send-alpha-conversion.cjs
 *   docker compose -f docker-compose.prod.yml exec api node scripts/send-alpha-conversion.cjs --dry-run
 *
 * This is a standalone duplicate of the query surface in lib/perseus/alpha-store.ts and the
 * copy in lib/perseus/alpha-email.ts's conversionEmail, kept deliberately simple (plain CommonJS,
 * no TS build step) so it can run directly with the `node` already in the production image. If
 * you change that copy, update the SUBJECT/text below to match.
 */

const Database = require("better-sqlite3");
const path = require("node:path");

const DRY_RUN = process.argv.includes("--dry-run");
const SITE_URL = "https://perseus.ltd";
const SITE_EMAIL = "security@perseus.ltd";

function dataDir() {
  const configured = process.env.SENTINEL_DATA_DIR?.trim();
  return configured ? path.resolve(configured) : path.join(process.cwd(), "data");
}

function firstName(name) {
  const trimmed = (name || "").trim();
  return trimmed ? trimmed.split(/\s+/)[0] : "there";
}

function conversionEmail(name, unsubscribeUrl) {
  const hi = firstName(name);
  const subject = "Perseus Code: moving from alpha to a full account";
  const text = `Hi ${hi},

You joined the Perseus Code alpha a while back — thank you for testing it with us early.

We're opening up paid accounts now. A full account gets you continuous scanning across your
repos, the complete Harpe active-testing suite (discovery, access-gap detection, and gated
injection/SQLi checks), and direct support from our team when a finding needs a second pair of
eyes.

If you'd like to move your account over, just reply to this email or reach us at ${SITE_EMAIL}
and we'll get you set up. If alpha access isn't something you're using right now, no action is
needed — and you're welcome to unsubscribe below.

— The Perseus team
${SITE_URL}

---
You're receiving this because you signed up for Perseus Code's alpha.
Unsubscribe: ${unsubscribeUrl}`;
  return { subject, text };
}

async function main() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey && !DRY_RUN) {
    console.error("RESEND_API_KEY is not set. Pass --dry-run to preview without sending.");
    process.exit(1);
  }
  const from = process.env.CONTACT_FROM || "Perseus Website <security@perseus.ltd>";

  const dbPath = path.join(dataDir(), "alpha.sqlite");
  const db = new Database(dbPath, { readonly: false });
  const targets = db
    .prepare(
      "SELECT * FROM alpha_signups WHERE unsubscribed_at IS NULL AND conversion_sent_at IS NULL ORDER BY created_at ASC",
    )
    .all();

  console.log(`${targets.length} recipient(s) pending the conversion email.${DRY_RUN ? " (dry run)" : ""}`);

  let sent = 0;
  let failed = 0;
  for (const row of targets) {
    const unsubscribeUrl = `${SITE_URL}/api/alpha/unsubscribe?token=${row.unsubscribe_token}`;
    const { subject, text } = conversionEmail(row.name, unsubscribeUrl);

    if (DRY_RUN) {
      console.log(`[dry-run] would email ${row.email}`);
      continue;
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `alpha-conversion-${row.id}`,
        },
        body: JSON.stringify({ from, to: [row.email], subject, text }),
      });
      if (response.ok) {
        db.prepare("UPDATE alpha_signups SET conversion_sent_at = ? WHERE id = ?").run(
          new Date().toISOString(),
          row.id,
        );
        sent += 1;
        console.log(`sent: ${row.email}`);
      } else {
        failed += 1;
        console.error(`resend rejected ${row.email}: HTTP ${response.status}`);
      }
    } catch (error) {
      failed += 1;
      console.error(`request failed for ${row.email}:`, error instanceof Error ? error.message : error);
    }

    // Stay well under Resend's rate limit rather than firing everything at once.
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  console.log(DRY_RUN ? "Dry run complete." : `Done. Sent ${sent}, failed ${failed}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
