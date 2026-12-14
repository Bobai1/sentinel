import Link from "next/link";
import { team, teamValues } from "@/lib/perseus/content";
import { LinkedInLink } from "@/components/perseus/linkedin-link";
import { pageMetadata } from "@/lib/perseus/metadata";

export const metadata = pageMetadata({
  title: "Team — Perseus",
  description:
    "Bobby Jonker, Viktor Tyshchenko, Les Vorster, and Olga Matveeva. SaaS security, integrations, identity, and infrastructure.",
  path: "/team",
});

export default function TeamPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="kicker">About Perseus</p>
          <h1 className="display mt-4 max-w-3xl text-4xl sm:text-5xl">
            Security-minded people, the same firm.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            Perseus is a SaaS security consulting firm that combines deep technical expertise with
            industry experience to deliver secure, scalable solutions. We excel in creating
            production-ready systems, forging strategic partnerships, and pushing the boundaries
            of modern software.
          </p>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">What we bring to the table</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Our team delivers end-to-end SaaS solutions with a focus on security, compliance,
          and user adoption.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {teamValues.map((value) => (
            <li key={value.title} className="panel p-5">
              <h3 className="font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{value.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">Meet the team</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Passionate experts committed to advancing SaaS security and driving
            adoption at scale.
          </p>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {team.map((person) => (
              <li key={person.id} className="grid gap-4 py-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <p className="font-mono text-xs text-faint" aria-hidden="true">
                    {person.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">{person.name}</h3>
                  <p className="mt-1 text-sm text-accent">{person.role}</p>
                  <div className="mt-2">
                    <LinkedInLink href={person.linkedin} name={person.name} />
                  </div>
                </div>
                <div className="md:col-span-8">
                  <p className="leading-relaxed text-muted">{person.bio}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {person.expertise.map((item) => (
                      <li key={item} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <h2 className="text-2xl font-semibold">Ready to work together?</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Let&apos;s discuss how Perseus can help you build secure, scalable SaaS products that drive real business value.
            </p>
            <Link href="/contact" className="btn btn-primary mt-6">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
