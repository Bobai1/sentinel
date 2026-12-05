"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./mark";

const links = [
  { href: "/services", label: "Services" },
  { href: "/sentinel", label: "Sentinel" },
  { href: "/case-studies", label: "Work" },
  { href: "/team", label: "Team" },
  { href: "/why-perseus", label: "Why Perseus" },
  { href: "/security", label: "Disclosure" },
];

function active(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItems({
  onNavigate,
  className,
  pathname,
}: {
  onNavigate?: () => void;
  className: string;
  pathname: string;
}) {
  return (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className={`${className} ${active(pathname, link.href) ? "nav-link-active" : ""}`}
          aria-current={active(pathname, link.href) ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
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
            <NavItems className="nav-link" pathname={pathname} />
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/contact" className="btn btn-primary hidden sm:inline-flex">
              Request an audit
            </Link>
            <button
              type="button"
              className="btn btn-ghost md:hidden"
              aria-haspopup="dialog"
              aria-controls="nav-dialog"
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
              pathname={pathname}
              onNavigate={() => dialogRef.current?.close()}
            />
            <Link href="/contact" className="btn btn-primary mt-4" onClick={() => dialogRef.current?.close()}>
              Request an audit
            </Link>
          </nav>
        </div>
      </dialog>
    </>
  );
}
