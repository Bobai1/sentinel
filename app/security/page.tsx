import type { Metadata } from "next";
import { pageMetadata } from "@/lib/perseus/metadata";
import { SITE } from "@/lib/perseus/content";

export const metadata: Metadata = pageMetadata({
  title: "Responsible disclosure — Perseus",
  description: "Report a vulnerability in Perseus systems to security@perseus.ltd. This is the responsible disclosure policy for perseus.ltd.",
  path: "/security",
});

export default function Page() {
  return (
    <>
      
      <header className="border-b border-line">
        <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="kicker">Security</p>
          <h1 className="display mt-4 text-4xl sm:text-5xl">Responsible disclosure</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            If you believe you have found a vulnerability in a system Perseus operates, write to{" "}
            <a className="text-link" href={`mailto:${SITE.securityEmail}`}>
              {SITE.securityEmail}
            </a>
            . Please give us a chance to investigate before you publish.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-14 text-muted sm:px-8">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">How to report</h2>
          <p className="mt-3 leading-relaxed">
            Email{" "}
            <a className="text-link" href={`mailto:${SITE.securityEmail}`}>
              {SITE.securityEmail}
            </a>{" "}
            with enough detail for us to reproduce the issue. A machine-readable copy of this
            contact point lives at{" "}
            <a className="text-link" href="/.well-known/security.txt">
              /.well-known/security.txt
            </a>
            .
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>What you tested, and the URL or component.</li>
            <li>Steps to reproduce, including requests where they help.</li>
            <li>The impact as you understand it.</li>
            <li>Whether you want to be credited, and how.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">In scope</h2>
          <p className="mt-3 leading-relaxed">
            perseus.ltd and the infrastructure Perseus operates for itself. That includes this
            website and the services behind it.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">Out of scope</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Systems owned by a Perseus client. Report those to the client.</li>
            <li>Social engineering, phishing, or physical attacks against staff.</li>
            <li>Denial of service, spam, and volumetric testing.</li>
            <li>Findings that require an already-compromised account you do not own.</li>
            <li>Missing headers or other issues with no demonstrated impact.</li>
          </ul>
          <p className="mt-4 leading-relaxed">
            If you find a problem in a system Perseus built for someone else and you cannot reach
            the owner, you may still write to {SITE.securityEmail}. We will help route it. We do
            not authorize testing of client systems through this policy.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">What we ask</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Make a good-faith effort to avoid privacy violations, data destruction, and interruption of the service.</li>
            <li>Do not access, modify, or exfiltrate data that is not yours. Stop at the proof.</li>
            <li>Do not publicly disclose the issue until we have had a reasonable chance to fix it.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">What we will do</h2>
          <p className="mt-3 leading-relaxed">
            We read reports sent to {SITE.securityEmail} and aim to acknowledge them promptly. We
            will keep you informed while we investigate, unless you ask us not to. Perseus does
            not publish a paid bounty for its own website. Client bug-bounty programs, when they
            exist, are run by those clients under their own rules.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-text">Safe harbor</h2>
          <p className="mt-3 leading-relaxed">
            If you follow this policy, act in good faith, and report promptly, Perseus will not
            pursue legal action against you for research against the in-scope systems above. We
            cannot make that promise for third-party or client systems we do not control. This
            policy is not a contract to test anything you have not been separately authorized to
            test.
          </p>
        </section>
        <section className="panel p-6 text-text">
          <h2 className="text-lg font-semibold">Send the report</h2>
          <p className="mt-2 text-muted">
            <a className="text-link text-base font-semibold" href={`mailto:${SITE.securityEmail}`}>
              {SITE.securityEmail}
            </a>
          </p>
          <p className="mt-3 text-sm text-faint">
            General project inquiries still go to{" "}
            <a className="text-link" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
