import type { Metadata } from "next";
import { pageMetadata } from "@/lib/perseus/metadata";
import Link from "next/link";
import { PageHeader } from "@/components/perseus/page-header";
import { additionalServices, securityServices } from "@/lib/perseus/content";

export const metadata: Metadata = pageMetadata({
  title: "Security services — Perseus",
  description: "Smart contract audits, security reviews and penetration testing, incident response, and monitoring. Tokenization, custody, payments, and infrastructure are also offered.",
  path: "/services",
});

export default function Page() {
  return (
    <>
      
      <PageHeader
        kicker="Services"
        title="Security first. The rest of the stack, still here."
        lede="The practice leads with audits, reviews, incident response, and monitoring. Design and deployment work — tokenization, custody, payments, ramps, ATMs — is offered alongside it."
      />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <h2 className="text-sm font-semibold tracking-wide text-accent">Security practice</h2>
        <div className="mt-4 border-t border-line">
          {securityServices.map((service) => (
            <article key={service.id} className="grid gap-6 border-b border-line py-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h3 className="text-2xl font-semibold tracking-tight">
                  <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                    {service.name}
                  </Link>
                </h3>
                <p className="mt-2 text-muted">{service.tagline}</p>
              </div>
              <div className="lg:col-span-7">
                <p className="leading-relaxed text-muted">{service.description}</p>
                <h4 className="mt-5 text-xs font-semibold tracking-[0.14em] text-faint uppercase">
                  Key deliverables
                </h4>
                <ul className="mt-3 space-y-1.5 text-sm text-text">
                  {service.deliverables.slice(0, 4).map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-accent" aria-hidden="true">
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/services/${service.id}`} className="btn btn-ghost mt-6">
                  Explore service
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div id="also-offered" className="mt-20 scroll-mt-24">
          <h2 className="display text-3xl">Also offered</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Comprehensive blockchain consulting services from smart contract development to
            complete infrastructure deployment.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {additionalServices.map((service) => (
              <article key={service.id} className="panel p-6">
                <h3 className="text-xl font-semibold tracking-tight">
                  <Link href={`/services/${service.id}`} className="text-text no-underline hover:text-accent">
                    {service.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{service.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{service.description}</p>
                <Link href={`/services/${service.id}`} className="text-link mt-4 inline-block text-sm font-semibold">
                  Explore service
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
