import { SITE } from "./site";

/**
 * Email copy for the Perseus Code alpha list. Two emails:
 *  - welcomeEmail: sent automatically the moment someone signs up (app/api/alpha/route.ts).
 *  - conversionEmail: sent later, by hand, via scripts/send-alpha-conversion.mjs, once Bobby is
 *    ready to invite alpha users to become paying customers. Not sent automatically.
 *
 * Review this copy before it goes out — it's written honestly about what Perseus Code does
 * (detection and safe, owner-gated active testing; no claim of "hacking" or exploitation), but
 * the tone and offer are yours to adjust.
 */

function firstName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "there";
  return trimmed.split(/\s+/)[0];
}

export function welcomeEmail(input: { name: string; unsubscribeUrl: string }) {
  const hi = firstName(input.name);
  const subject = "You're on the Perseus Code alpha list";
  const text = `Hi ${hi},

Thanks for signing up for early access to Perseus Code.

Perseus Code is a self-hosted security scanner: static analysis (SAST rules, SBOM) across your
codebase, a dedicated scanner for EVM smart contracts, and Harpe, our active-testing module.
Harpe finds real, provable exposure — things like open redirects, access gaps, and SQL/command
injection points — with checks that are read-only by construction and gated behind domain
verification, a recorded authorization, and (for the deeper checks) a fresh backup
acknowledgment and a testing window you control. It proves what it finds; it doesn't touch your
data.

You're on the list for alpha access. We're bringing people in gradually so we can work closely
with early users — expect a follow-up from us directly as we open up the next batch, and feel
free to reply to this email with questions or with a domain you'd like us to walk through together.

— The Perseus team
${SITE.url}

---
You're receiving this because you asked for early access to Perseus Code.
Unsubscribe: ${input.unsubscribeUrl}`;
  return { subject, text };
}

export function conversionEmail(input: { name: string; unsubscribeUrl: string }) {
  const hi = firstName(input.name);
  const subject = "Perseus Code: moving from alpha to a full account";
  const text = `Hi ${hi},

You joined the Perseus Code alpha a while back — thank you for testing it with us early.

We're opening up paid accounts now. A full account gets you continuous scanning across your
repos, the complete Harpe active-testing suite (discovery, access-gap detection, and gated
injection/SQLi checks), and direct support from our team when a finding needs a second pair of
eyes.

If you'd like to move your account over, just reply to this email or reach us at ${SITE.email}
and we'll get you set up. If alpha access isn't something you're using right now, no action is
needed — and you're welcome to unsubscribe below.

— The Perseus team
${SITE.url}

---
You're receiving this because you signed up for Perseus Code's alpha.
Unsubscribe: ${input.unsubscribeUrl}`;
  return { subject, text };
}
