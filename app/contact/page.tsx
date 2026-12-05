import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/perseus/contact-form";
import { SITE, contactServices } from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact — Perseus",
  description: "Tell Perseus about an audit, a review, an incident, or a build. info@perseus.ltd. Vulnerability reports go to security@perseus.ltd.",
  path: "/contact",
});

const next = [
  {
    title: "Initial Response",
    body: "We'll review your inquiry and respond within 24 hours",
  },
  {
    title: "Discovery Call",
    body: "We'll schedule a call to understand your requirements",
  },
  {
    title: "Proposal",
    body: "We'll deliver a detailed proposal and timeline",
  },
];

export default function Page() {
  return (
    <>
      
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="kicker">Contact</p>
          <h1 className="display mt-4 text-4xl sm:text-5xl">Let's build something secure.</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Ready to start your blockchain project? Tell us about your needs and we'll be in
            touch within 24 hours.
          </p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Suspense fallback={<div className="panel p-8 text-sm text-muted">Loading the form…</div>}>
            <ContactForm
              services={contactServices}
              email={SITE.email}
              securityEmail={SITE.securityEmail}
            />
          </Suspense>
        </div>
        <aside className="space-y-5 lg:col-span-5">
          <section className="panel p-6">
            <h2 className="font-semibold">Direct contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a className="text-link" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
              </li>
              <li>
                <a className="text-link" href={`mailto:${SITE.securityEmail}`}>
                  {SITE.securityEmail}
                </a>
                <span className="block text-faint">Vulnerability disclosure</span>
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
            </ul>
          </section>
          <section className="panel p-6">
            <h2 className="font-semibold">What happens next?</h2>
            <ol className="mt-4 space-y-4">
              {next.map((item, index) => (
                <li key={item.title} className="grid grid-cols-[auto_1fr] gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold text-ink">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{item.title}</span>
                    <span className="text-sm text-muted">{item.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}
