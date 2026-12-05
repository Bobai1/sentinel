import Link from "next/link";
import { SITE } from "@/lib/perseus/content";
import { Logo } from "./mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <Logo className="h-7 w-7" />
            <span className="font-semibold">Perseus</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Blockchain security and consulting. Audits, reviews, incident response, and the
            systems work that sits beside them.
          </p>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold">Security practice</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/services/smart-contract-audits">
                Smart contract audits
              </Link>
            </li>
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/services/security-reviews">
                Reviews &amp; pentesting
              </Link>
            </li>
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/services/incident-response">
                Incident response
              </Link>
            </li>
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/services/monitoring">
                Monitoring &amp; bounty readiness
              </Link>
            </li>
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/sentinel">
                Sentinel
              </Link>
            </li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a className="text-link" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
            </li>
            <li>
              <a className="text-link" href={`mailto:${SITE.securityEmail}`}>
                {SITE.securityEmail}
              </a>
              <span className="text-faint"> — vulnerability disclosure</span>
            </li>
            <li>
              <a className="text-muted no-underline hover:text-text" href={SITE.twitter} target="_blank" rel="noopener noreferrer">
                {SITE.twitterHandle}
              </a>
            </li>
            <li>
              <a className="text-muted no-underline hover:text-text" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                {SITE.linkedinLabel}
              </a>
            </li>
            <li>
              <Link className="text-muted no-underline hover:text-text" href="/security">
                Responsible disclosure
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-faint sm:px-8">
          © {new Date().getFullYear()} Perseus Ltd
        </p>
      </div>
    </footer>
  );
}
