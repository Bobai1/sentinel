import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SentinelProduct } from "@/components/perseus/sentinel-product";
import { getService, relatedServices, services } from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return services.map((service) => ({ id: service.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const service = getService(id);
  if (!service) return { title: "Page not found — Perseus" };
  return pageMetadata({
    title: `${service.name} — Perseus`,
    description: service.description,
    path: `/services/${service.id}`,
  });
}

export default async function ServicePage({ params }: { params: Params }) {
  const { id } = await params;
  const service = getService(id);
  if (!service) notFound();
  const related = relatedServices(service);
  const kicker = service.group === "security" ? "Security practice" : "Also offered";

  return (
<article>
        <header className="border-b border-line">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <p className="kicker">{kicker}</p>
            <h1 className="display mt-4 max-w-3xl text-4xl sm:text-5xl">{service.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">{service.tagline}</p>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed">{service.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={`/contact?service=${service.id}`} className="btn btn-primary">
                Discuss this service
              </Link>
              <Link href="/services" className="btn btn-ghost">
                All services
              </Link>
            </div>
          </div>
        </header>
        {service.id === "monitoring" ? <SentinelProduct variant="service" /> : null}
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Key deliverables</h2>
            <ul className="mt-5 space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex gap-3 text-muted">
                  <span className="mt-1 text-accent" aria-hidden="true">
                    ▸
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Our approach</h2>
            <ol className="mt-5 space-y-6">
              {service.approach.map((step) => (
                <li key={step.step} className="grid grid-cols-[auto_1fr] gap-4">
                  <span className="font-mono text-sm text-accent">
                    {String(step.step).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        {related.length > 0 ? (
          <aside className="border-t border-line">
            <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
              <h2 className="text-xl font-semibold">Related services</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-3">
                {related.map((item) => (
                  <li key={item.id} className="panel p-5">
                    <p className="text-xs tracking-wide text-faint uppercase">
                      {item.group === "security" ? "Security" : "Also offered"}
                    </p>
                    <h3 className="mt-2 font-semibold">
                      <Link href={`/services/${item.id}`} className="text-text no-underline hover:text-accent">
                        {item.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm text-muted">{item.tagline}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        ) : null}
      </article>
  );
}
