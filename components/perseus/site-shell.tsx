"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "./mark";
import { SITE } from "@/lib/perseus/site";

const links = [
  { href: "/services", label: "Services" },
  { href: "/case-studies", label: "Work" },
  { href: "/team", label: "Team" },
  { href: "/why-perseus", label: "Why Perseus" },
  { href: "/sentinel", label: "Sentinel" },
  { href: "/hackenomics", label: "Hackenomics" },
  { href: "/research", label: "Research" },
  { href: "/security", label: "Disclosure" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItems({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className: string;
}) {
  const pathname = usePathname();
  return (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className={`${className} ${isActive(pathname, link.href) ? "nav-link-active" : ""}`}
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialogRef.current?.close();
    window.scrollTo(0, 0);
  }, [pathname]);

  function openMenu() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-text no-underline" aria-label="Perseus home">
            <Logo />
            <span className="text-lg font-semibold tracking-tight">Perseus</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            <NavItems className="nav-link" />
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/contact" className="btn btn-primary hidden sm:inline-flex">
              Request an audit
            </Link>
            <button
              type="button"
              className="btn btn-ghost md:hidden"
              aria-haspopup="dialog"
              onClick={openMenu}
            >
              Menu
            </button>
          </div>
        </div>
      </header>
      <dialog id="nav-dialog" ref={dialogRef} aria-label="Site menu">
        <div className="flex h-full flex-col px-6 py-5">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Perseus</span>
            <button type="button" className="btn btn-ghost" onClick={() => dialogRef.current?.close()}>
              Close
            </button>
          </div>
          <nav className="mt-10 flex flex-col gap-5" aria-label="Mobile">
            <NavItems
              className="text-2xl font-medium text-text no-underline"
              onNavigate={() => dialogRef.current?.close()}
            />
            <Link
              href="/contact"
              className="btn btn-primary mt-4"
              onClick={() => dialogRef.current?.close()}
            >
              Request an audit
            </Link>
          </nav>
        </div>
      </dialog>
      <div id="content">{children}</div>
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
                <Link className="text-muted no-underline hover:text-text" href="/research">
                  Research
                </Link>
              </li>
              <li>
                <Link className="text-muted no-underline hover:text-text" href="/hackenomics">
                  Hackenomics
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
    </>
  );
}
