import type { Metadata } from "next";
import { pageMetadata } from "@/lib/perseus/metadata";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "Page not found — Perseus",
  description: "That page is not on perseus.ltd.",
  path: "/404",
});

export default function NotFound() {
  return (
    <>
      
      <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
        <p className="kicker">404</p>
        <h1 className="display mt-4 text-4xl sm:text-5xl">This page is not on the site.</h1>
        <p className="mt-4 text-lg text-muted">
          The address may be out of date. The security practice, case studies, and contact form
          are still here.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Back home
          </Link>
          <Link href="/services" className="btn btn-ghost">
            View services
          </Link>
        </div>
      </div>
    </>
  );
}
