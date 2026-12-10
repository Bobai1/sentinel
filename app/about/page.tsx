import Link from "next/link";
import { PageHeader } from "@/components/perseus/page-header";
import { StudyMark } from "@/components/perseus/mark";
import { LinkedInLink } from "@/components/perseus/linkedin-link";
import {
  additionalServices,
  caseStudies,
  outcomes,
  securityServices,
  team,
  teamValues,
  trackRecord,
  whyPillars,
} from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata = pageMetadata({
  title: "About Perseus — services, work, team and why",
  description:
    "Everything Perseus does in one place: SaaS security services, selected work, the team behind it, and why teams choose us.",
  path: "/about",
});

const sections = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "team", label: "Team" },
  { id: "why", label: "Why Perseus" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        kicker="About Perseus"
        title="One practice, start to finish."
        lede="Security services, the work behind them, the people who do it, and the reason teams choose us — all on one page."
      />

      <nav className="sticky top-16 z-30 border-b border-line bg-bg/90 backdrop-blur" aria-label="On this page">
        <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 py-3 sm:px-8">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="text-sm font-semibold text-muted no-underline hover:text-accent">
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <section id="services" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16 sm:px-8">
        <h2 className="display text-3xl">Services</h2>
        <p className="mt-3 max-w-2xl text-muted">
          The practice leads with audits, reviews, incident response, and monitoring. Design and deployment work —
          integrations, identity, payments, and cloud — is offered alongside it.
        </p>
        <div className="mt-8 border-t border-line">
          {securityServices.map((service) => (
            <article key={service.id} className="grid gap-6 border-b border-line py-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h3 className="text-xl font-semibold tracking-tight">
                  <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                    {service.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{service.tagline}</p>
              </div>
              <div className="lg:col-span-8">
                <p className="leading-relaxed text-muted">{service.description}</p>
                <Link href={`/services/${service.id}`} className="text-link mt-3 inline-block text-sm font-semibold">
                  Explore service
                </Link>
              </div>
            </article>
          ))}
        </div>
        <h3 className="mt-14 text-2xl font-semibold tracking-tight">Also offered</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {additionalServices.map((service) => (
            <article key={service.id} className="panel p-6">
              <h3 className="text-lg font-semibold tracking-tight">
                <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                  {service.name}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-muted">{service.tagline}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="work" className="border-t border-line bg-raised/30">
        <div className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16 sm:px-8">
          <h2 className="display text-3xl">Work</h2>
          <p className="mt-3 max-w-2xl text-muted">
            See how we help teams build secure, scalable SaaS products. These are delivery engagements from the broader practice.
          </p>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {caseStudies.map((study, index) => (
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

      <section id="team" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16 sm:px-8">
        <h2 className="display text-3xl">Team</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Security-minded people, the same firm. We work as an extension of your team.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((person) => (
            <li key={person.id} className="panel p-5">
              <p className="font-mono text-xs text-faint" aria-hidden="true">
                {person.name.split(" ").map((part) => part[0]).join("")}
              </p>
              <h3 className="mt-3 font-semibold">{person.name}</h3>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-sm text-accent">{person.role}</p>
                <LinkedInLink href={person.linkedin} name={person.name} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{person.bio}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-12 text-xl font-semibold">What we bring to the table</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {teamValues.map((value) => (
            <li key={value.title} className="panel p-5">
              <h4 className="font-semibold">{value.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{value.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="why" className="border-t border-line bg-raised/30">
        <div className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16 sm:px-8">
          <h2 className="display text-3xl">Why Perseus</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {whyPillars.map((pillar, index) => (
              <article key={pillar.title} className="panel p-6">
                <p className="font-mono text-xs text-faint">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{pillar.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{pillar.description}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted">
                  {pillar.benefits.map((benefit) => (
                    <li key={benefit} className="flex gap-2">
                      <span className="text-accent" aria-hidden="true">▸</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <h3 className="mt-14 text-xl font-semibold">Outcomes we optimize</h3>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {outcomes.map((item) => (
              <li key={item.title} className="panel p-5">
                <h4 className="font-semibold">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
            {trackRecord.map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd className="mt-2 text-3xl font-semibold tracking-tight text-accent">{item.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className="btn btn-primary">
              Start a conversation
            </Link>
            <Link href="/sentinel" className="btn btn-ghost">
              Explore Sentinel
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
