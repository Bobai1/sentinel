import Link from "next/link";

const links = [
  { href: "/sentinel", label: "Overview" },
  { href: "/sentinel/live", label: "Live" },
  { href: "/sentinel/trace", label: "Trace" },
];

export function SentinelSubnav({ current }: { current: string }) {
  return (
    <nav
      className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2 px-5 py-6 md:px-8"
      aria-label="Sentinel"
    >
      {links.map((link) => {
        const here = link.href === current;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={here ? "text-sm font-semibold text-cyan-200" : "text-sm text-white/55 hover:text-white"}
            aria-current={here ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
