import type { Metadata } from "next";
import { pageMetadata } from "@/lib/perseus/metadata";
import Link from "next/link";
import { outcomes, trackRecord, whyPillars } from "@/lib/perseus/content";

export const metadata: Metadata = pageMetadata({
  title: "Why Perseus — security, delivery, and the record behind both",
  description: "Why teams choose Perseus: build and audit under one roof, infrastructure to experience, tokenization, and speed without shortcuts.",
  path: "/why-perseus",
});

export default function Page() {
  return (
    <>
      
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="kicker">Why teams choose Perseus</p>
          <h1 className="display mt-4 max-w-3xl text-4xl sm:text-5xl">
            We deliver more than code—we deliver secure, compliant, production-ready blockchain
            solutions that scale.
          </h1>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {whyPillars.map((pillar, index) => (
          <section key={pillar.title} className="grid gap-6 border-b border-line py-12 lg:grid-cols-12">
            <p className="font-mono text-sm text-faint lg:col-span-1">
              {String(index + 1).padStart(2, "0")}
            </p>
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-semibold tracking-tight">{pillar.title}</h2>
              <p className="mt-4 leading-relaxed text-muted">{pillar.description}</p>
            </div>
            <ul className="space-y-3 lg:col-span-6">
              {pillar.benefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-muted">
                  <span className="text-accent" aria-hidden="true">
                    ▸
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="border-y border-line bg-raised/30">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">Outcomes we optimize</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Every engagement is designed to deliver measurable improvements across these critical
            dimensions.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {outcomes.map((item) => (
              <li key={item.title} className="panel p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="panel px-6 py-10 text-center sm:px-12">
          <h2 className="text-3xl font-semibold tracking-tight">Our track record</h2>
          <dl className="mt-8 grid gap-8 sm:grid-cols-3">
            {trackRecord.map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd className="mt-2 text-4xl font-semibold tracking-tight text-accent">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-8 max-w-2xl text-muted">
            We've helped leading blockchain projects launch securely and scale successfully.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/case-studies" className="btn btn-primary">
              View case studies
            </Link>
            <Link href="/contact" className="btn btn-ghost">
              Start a conversation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
