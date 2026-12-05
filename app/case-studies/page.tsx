import type { Metadata } from "next";
import { pageMetadata } from "@/lib/perseus/metadata";
import Link from "next/link";
import { PageHeader } from "@/components/perseus/page-header";
import { StudyMark } from "@/components/perseus/mark";
import { caseStudies } from "@/lib/perseus/content";

export const metadata: Metadata = pageMetadata({
  title: "Case studies — Perseus",
  description: "Selected workstreams: on-chain funds, real-estate tokenization, NFT launches, crypto ATM networks, and enterprise crypto payments.",
  path: "/case-studies",
});

export default function Page() {
  const [featured, ...rest] = caseStudies;
  return (
    <>
      
      <PageHeader
        kicker="Selected workstreams"
        title="Real results from real projects."
        lede="See how we help teams build secure, scalable blockchain solutions. These are delivery engagements from the broader practice — the figures below are the ones already published for each project."
      />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <article className="grid items-center gap-8 border-b border-line pb-12 lg:grid-cols-2">
          <StudyMark index={0} title={featured.title} />
          <div>
            <p className="kicker">Featured case study</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {featured.serviceTags.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              <Link href={`/case-studies/${featured.id}`} className="text-text no-underline hover:text-accent">
                {featured.title}
              </Link>
            </h2>
            <p className="mt-3 leading-relaxed text-muted">{featured.summary}</p>
            <Link href={`/case-studies/${featured.id}`} className="btn btn-ghost mt-6">
              View case study
            </Link>
          </div>
        </article>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {rest.map((study, index) => (
            <article key={study.id}>
              <StudyMark index={index + 1} title={study.title} />
              <div className="mt-4 flex flex-wrap gap-2">
                {study.serviceTags.map((tag) => (
                  <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                <Link href={`/case-studies/${study.id}`} className="text-text no-underline hover:text-accent">
                  {study.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{study.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
