import Link from "next/link";
import { StudyMark } from "@/components/perseus/mark";
import { AlphaSignupForm } from "@/components/perseus/alpha-signup-form";
import { pageMetadata } from "@/lib/perseus/metadata";
import {
  additionalServices,
  caseStudies,
  perseusCodeCapabilities,
  securityServices,
  sentinelCapabilities,
  team,
  testimonials,
} from "@/lib/perseus/content";
import { SITE } from "@/lib/perseus/site";

export const metadata = pageMetadata({
  title: "Perseus — SaaS security for teams that ship",
  description:
    "Perseus is a SaaS security and consulting firm. Security audits, penetration testing, incident response, and ongoing monitoring for SaaS businesses.",
  path: "/",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://perseus.ltd/#organization",
  name: "Perseus Ltd",
  url: "https://perseus.ltd/",
  logo: "https://perseus.ltd/logo.png",
  description:
    "SaaS security and consulting: security audits, reviews, incident response, and monitoring.",
  email: "security@perseus.ltd",
  sameAs: [
    "https://x.com/PerseusLtdSec",
    "https://www.linkedin.com/company/perseusltd",
    "https://medium.com/@PerseusSecurity",
    "https://www.reddit.com/user/PerseusSecurity",
    "https://www.facebook.com/profile.php?id=61597085260025",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: "security@perseus.ltd",
    url: "https://perseus.ltd/contact",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "SaaS Security Audits", url: "https://perseus.ltd/services/smart-contract-audits" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Security Reviews & Penetration Testing", url: "https://perseus.ltd/services/security-reviews" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Incident Response", url: "https://perseus.ltd/services/incident-response" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Monitoring & Bug Bounty Readiness", url: "https://perseus.ltd/services/monitoring" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Full-Stack Engineering", url: "https://perseus.ltd/services/smart-contracts" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Platform Integration", url: "https://perseus.ltd/services/rwa-tokenization" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Data & Analytics", url: "https://perseus.ltd/services/fund-tokenization" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Software", url: "https://perseus.ltd/services/nft-programs" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Access & Identity", url: "https://perseus.ltd/services/crypto-custody" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Payments & Billing", url: "https://perseus.ltd/services/payments" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Third-Party Integrations", url: "https://perseus.ltd/services/fiat-ramps" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Cloud Deployments", url: "https://perseus.ltd/services/crypto-atm" } },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-end gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="kicker">SaaS security</p>
            <h1 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">
              Security that lets SaaS teams ship with confidence.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              Security audits, penetration testing, incident response, and continuous monitoring for SaaS platforms of every size.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact?service=smart-contract-audits" className="btn btn-primary">
                Request an audit
              </Link>
              <Link href="/about#services" className="btn btn-ghost">
                View security services
              </Link>
            </div>
          </div>
          <aside className="panel p-6 sm:p-8 lg:col-span-5" aria-label="Security practice">
            <p className="kicker">The practice</p>
            <ol className="mt-5 divide-y divide-line">
              {securityServices.map((service, index) => (
                <li key={service.id} className="flex gap-4 py-3.5">
                  <span className="font-mono text-xs text-faint">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <Link
                      href={`/services/${service.id}`}
                      className="font-semibold text-text no-underline hover:text-accent"
                    >
                      {service.name}
                    </Link>
                    <span className="mt-0.5 block text-sm text-muted">{service.tagline}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
              <span className="block text-base font-semibold text-text">$10 Billion+ in Businesses Secured</span>
              From security audits to complete infrastructure deployments, we secure and scale SaaS platforms.
            </p>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-raised/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8">
          <div>
            <p className="text-3xl font-semibold tracking-tight">300+</p>
            <p className="mt-1 text-sm text-muted">Businesses Secured</p>
          </div>
          <div>
            <p className="text-3xl font-semibold tracking-tight">1,000+</p>
            <p className="mt-1 text-sm text-muted">Security Reviews Completed</p>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-accent uppercase">Disclosure</p>
            <p className="mt-2 text-sm text-muted">
              <a className="text-link" href="mailto:security@perseus.ltd">
                security@perseus.ltd
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="code" className="border-b border-line bg-raised/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="kicker">Product · Alpha</p>
            <h2 className="display mt-3 text-4xl">Perseus Code</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
              A self-hosted security scanner you run in your own infrastructure. Static analysis
              and active testing, built so findings are proven, not guessed — and your code never
              leaves your servers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a className="btn btn-primary" href="https://scan.perseus.ltd/">
                Sign in to Perseus Code
              </a>
            </div>
            <div className="mt-10 max-w-lg">
              <p className="text-sm font-semibold text-text">Request alpha access</p>
              <p className="mt-1 text-sm text-muted">
                We&apos;re bringing in early users gradually. Leave your email and we&apos;ll reach out.
              </p>
              <div className="mt-4">
                <AlphaSignupForm />
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <ul className="grid gap-5 sm:grid-cols-2">
              {perseusCodeCapabilities.map((item) => (
                <li key={item.title} className="panel p-5">
                  <p className="font-semibold text-text">{item.title}</p>
                  <p className="mt-2 text-sm text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Security services</p>
            <h2 className="display mt-3 text-4xl">What we lead with</h2>
          </div>
          <Link href="/about#services" className="text-link font-semibold">
            All services
          </Link>
        </div>
        <div className="mt-8 border-t border-line">
          {securityServices.map((service, index) => (
            <article key={service.id} className="grid gap-4 border-b border-line py-8 md:grid-cols-12">
              <p className="font-mono text-sm text-faint md:col-span-1">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="text-2xl font-semibold tracking-tight md:col-span-4">
                <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                  {service.name}
                </Link>
              </h3>
              <p className="text-muted md:col-span-5">{service.description}</p>
              <p className="md:col-span-2 md:text-right">
                <Link href={`/services/${service.id}`} className="text-link text-sm font-semibold">
                  Explore
                </Link>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="sentinel" className="border-y border-line bg-raised/30">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker">Featured product</p>
            <h2 className="display mt-3 text-4xl">Sentinel</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Sentinel is Perseus&apos;s read-only on-chain monitor for Ethereum and Tron. It watches
              fund flows involving tracked wallets, follows those flows across hops, and flags
              arrivals at labelled exchange endpoints as KYC leads.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              It is the system behind Monitoring &amp; Bug Bounty Readiness: a live dashboard,
              activity tracing, and incident dossiers. Read-only and safe to connect.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/sentinel" className="btn btn-primary">
                Launch Sentinel
              </Link>
              <Link href="/services/monitoring" className="btn btn-ghost">
                Monitoring service
              </Link>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {sentinelCapabilities.map((item) => (
              <li key={item.title} className="panel p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-line bg-raised/30">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="kicker">Client testimonials</p>
          <h2 className="display mt-3 max-w-2xl text-4xl">
            Hear from teams we&apos;ve helped secure and scale their SaaS businesses
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {testimonials.map((item) => (
              <figure key={item.id} className="panel flex h-full flex-col p-6">
                <blockquote className="text-base leading-relaxed text-text">
                  <p>“{item.quote}”</p>
                </blockquote>
                <figcaption className="mt-auto border-t border-line pt-4 text-sm">
                  <span className="block font-semibold">{item.author}</span>
                  <span className="text-muted">
                    {item.authorTitle}, {item.company}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <p className="kicker">Also offered</p>
          <h2 className="display mt-3 text-4xl">The rest of the practice</h2>
          <p className="mt-4 text-lg text-muted">
            Perseus still designs and ships SaaS products — platforms, APIs, integrations, and infrastructure. These sit beside the security work. They are not the headline.
          </p>
        </div>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {additionalServices.map((service) => (
            <li key={service.id} className="bg-bg p-5">
              <h3 className="font-semibold">
                <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                  {service.name}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{service.tagline}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">Selected workstreams</p>
              <h2 className="display mt-3 text-4xl">Featured work</h2>
              <p className="mt-3 max-w-2xl text-muted">
                Real results from real projects—see how we help teams build secure, scalable SaaS products.
              </p>
            </div>
            <Link href="/about#work" className="text-link font-semibold">
              View all case studies
            </Link>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {caseStudies.slice(0, 3).map((study, index) => (
              <article key={study.id}>
                <StudyMark index={index} title={study.title} />
                <div className="mt-4 flex flex-wrap gap-2">
                  {study.serviceTags.map((tag) => (
                    <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">
                  <Link href={`/case-studies/${study.id}`} className="text-text no-underline hover:text-accent">
                    {study.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{study.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">Team</p>
              <h2 className="display mt-3 text-4xl">Meet the team</h2>
            </div>
            <Link href="/team" className="text-link font-semibold">
              Full bios
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((person) => (
              <li key={person.id} className="panel p-5">
                <p className="font-mono text-xs text-faint" aria-hidden="true">
                  {person.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </p>
                <h3 className="mt-3 font-semibold">{person.name}</h3>
                <p className="mt-1 text-sm text-muted">{person.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-20 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="display max-w-xl text-4xl sm:text-5xl">Let&apos;s build something secure.</h2>
            <p className="mt-4 max-w-xl text-lg text-muted">
              Ready to start your SaaS project? Tell us about your needs and we&apos;ll be in touch within 24 hours.
            </p>
          </div>
          <Link href="/contact" className="btn btn-primary">
            Start a conversation
          </Link>
        </div>
      </section>
    </>
  );
}
