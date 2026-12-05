import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudyMark } from "@/components/perseus/mark";
import { caseStudies, getCaseStudy } from "@/lib/perseus/content";
import { pageMetadata } from "@/lib/perseus/metadata";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return caseStudies.map((study) => ({ id: study.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const study = getCaseStudy(id);
  if (!study) return { title: "Page not found — Perseus" };
  return pageMetadata({
    title: `${study.title} — Perseus`,
    description: study.summary,
    path: `/case-studies/${study.id}`,
  });
}

export default async function CaseStudyPage({ params }: { params: Params }) {
  const { id } = await params;
  const study = getCaseStudy(id);
  if (!study) notFound();
  const index = caseStudies.findIndex((item) => item.id === study.id);
  const others = caseStudies.filter((item) => item.id !== study.id).slice(0, 3);

  return (
<article>
        <header className="border-b border-line">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
            <Link href="/case-studies" className="text-link text-sm font-semibold">
              Back to case studies
            </Link>
            <div className="mt-6 flex flex-wrap gap-2">
              {study.serviceTags.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="display mt-4 max-w-3xl text-4xl sm:text-5xl">{study.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-muted">{study.summary}</p>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <StudyMark index={Math.max(index, 0)} title={study.title} />
          <div className="mt-12 grid gap-10 lg:grid-cols-3">
            <section>
              <h2 className="text-lg font-semibold">Challenge &amp; context</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{study.challenge}</p>
            </section>
            <section>
              <h2 className="text-lg font-semibold">What we did</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{study.solution}</p>
            </section>
            <section>
              <h2 className="text-lg font-semibold">Results &amp; impact</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{study.outcome}</p>
            </section>
          </div>
          <h2 className="mt-14 text-lg font-semibold">Results reported for this engagement</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {study.metrics.map((metric) => (
              <div key={metric.label} className="panel p-5">
                <dt className="text-sm text-muted">{metric.label}</dt>
                <dd className="mt-2 text-2xl font-semibold tracking-tight">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <aside className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
            <h2 className="text-xl font-semibold">Related projects</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {others.map((item) => (
                <li key={item.id} className="panel p-5">
                  <h3 className="font-semibold">
                    <Link href={`/case-studies/${item.id}`} className="text-text no-underline hover:text-accent">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-muted">{item.summary}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="btn btn-primary">
                Start your project
              </Link>
              <p className="max-w-md self-center text-sm text-muted">
                Ready to build your own success story? Let's discuss your blockchain project.
              </p>
            </div>
          </div>
        </aside>
      </article>
  );
}
