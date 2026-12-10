"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SITE } from "@/lib/perseus/site";

type Item = { href: string; label: string; blurb: string };

const code: Item[] = [
  { href: "https://scan.perseus.ltd/", label: "Open Perseus Code", blurb: "Scan repos and domains, invite-only." },
  { href: "/#code", label: "How it works", blurb: "See what Perseus Code checks and how a scan runs." },
];

const intel: Item[] = [
  { href: "/hackenomics", label: "Hackenomics", blurb: "Verified database of real hacks, losses and attack types." },
  { href: "/research", label: "Research", blurb: "Write-ups on incidents and attack techniques." },
  { href: "/compliance", label: "Compliance (USDT/USDC screening)", blurb: "Check an address against stablecoin freezes and risk scores." },
  { href: "/sentinel", label: "Sentinel (wallet tracing)", blurb: "Follow stolen funds across hops to exchange deposit addresses." },
  { href: "/api", label: "Incident API", blurb: "Read-only JSON for crypto hacks, verified incidents and traces." },
];

function Chevron() {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState<"code" | "intel" | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    setDd(null);
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let q = false;
    const update = () => {
      q = false;
      const b = bar.current;
      if (!b || reduced) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      b.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0).toFixed(4) + ")";
    };
    const onScroll = () => {
      if (q) return;
      q = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setDd(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDd(null);
        setOpen(false);
      }
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const intelActive = intel.some((i) => pathname === i.href || pathname.startsWith(i.href + "/"));
  const close = () => {
    setOpen(false);
    setDd(null);
  };

  return (
    <header className={"nav scrolled always" + (open ? " open" : "")} id="nav" ref={root}>
      <span className="progress" ref={bar} aria-hidden="true" />
      <a className="brand" href="/" aria-label="Perseus home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mark" src="/logo.png?v=2" alt="" aria-hidden="true" />
        <span>Perseus</span>
      </a>
      <nav className="links" aria-label="Main">
        <div className={"dd" + (dd === "code" ? " open" : "")}>
          <button
            type="button"
            className="dd-btn"
            aria-expanded={dd === "code"}
            aria-haspopup="true"
            onClick={(e) => {
              e.stopPropagation();
              setDd((v) => (v === "code" ? null : "code"));
            }}
          >
            Perseus Code <Chevron />
          </button>
          <div className="dd-menu" role="menu">
            {code.map((i) => (
              <a key={i.href} href={i.href} role="menuitem" onClick={close}>
                <b>{i.label}</b>
                <span>{i.blurb}</span>
              </a>
            ))}
          </div>
        </div>
        <div className={"dd" + (dd === "intel" ? " open" : "")}>
          <button
            type="button"
            className={"dd-btn" + (intelActive ? " cur" : "")}
            aria-expanded={dd === "intel"}
            aria-haspopup="true"
            onClick={(e) => {
              e.stopPropagation();
              setDd((v) => (v === "intel" ? null : "intel"));
            }}
          >
            Perseus Intel <Chevron />
          </button>
          <div className="dd-menu" role="menu">
            {intel.map((i) => (
              <Link key={i.href} href={i.href} role="menuitem" onClick={close} className={pathname === i.href ? "cur" : ""}>
                <b>{i.label}</b>
                <span>{i.blurb}</span>
              </Link>
            ))}
          </div>
        </div>
        <a href="/#audits" onClick={close}>Audits &amp; pentests</a>
        <a href="/#pricing" onClick={close}>Pricing</a>
        <a href="/hackenomics" onClick={close}>Hackenomics</a>
        <a href="/api" onClick={close}>API</a>
        <Link className="btn light sm m-only" href="/contact" onClick={close}>Request an audit</Link>
      </nav>
      <div className="nav-cta">
        <a className="btn ghost sm" href="https://scan.perseus.ltd/">Sign in</a>
        <Link className="btn light sm" href="/contact">Request an audit</Link>
        <button
          className="menu"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((v) => !v);
          }}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div className="foot-col">
          <h4>Products</h4>
          <a href="https://scan.perseus.ltd/">Perseus Code</a>
          <a href="/hackenomics">Hackenomics</a>
          <a href="/api">Incident API</a>
          <Link href="/compliance">Stablecoin compliance</Link>
          <Link href="/sentinel">Sentinel</Link>
        </div>
        <div className="foot-col">
          <h4>Services</h4>
          <Link href="/contact">Smart contract audits</Link>
          <Link href="/contact">Penetration tests</Link>
          <a href="/report">Report a hack</a>
        </div>
        <div className="foot-col">
          <h4>Research</h4>
          <a href="/research">Research</a>
          <a href="/hackenomics">Hack data</a>
          <Link href="/security">Disclosure</Link>
        </div>
        <div className="foot-col">
          <h4>Company</h4>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <a href={SITE.twitter} rel="noopener noreferrer">X</a>
          <a href={SITE.linkedin} rel="noopener noreferrer">LinkedIn</a>
          <a href={SITE.facebook} rel="noopener noreferrer">Facebook</a>
        </div>
      </div>
      <div className="foot-bar">
        <a className="brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mark" src="/logo.png?v=2" alt="" aria-hidden="true" />
          <span>Perseus</span>
        </a>
        <span className="muted">Code security, hack intelligence, audits and pentests.</span>
        <span className="muted">© 2026 Perseus</span>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="px px-hd">
        <Nav />
      </div>
      <div id="content">{children}</div>
      <div className="px px-ft">
        <Footer />
      </div>
    </>
  );
}
