import type { ReactNode } from "react";
import { PageFx, Rain } from "./fx";

export const MONITORING_ONLY = "Monitoring only. Perseus never contacts anyone or signs transactions.";

export function SafeBadge() {
  return (
    <span className="safe">
      <span className="live-dot" aria-hidden="true" />
      {MONITORING_ONLY}
    </span>
  );
}

/** Short page header: one line saying what the page does and who it is for, then straight into the content. */
export function AppHead({
  eyebrow,
  title,
  lede,
  safe = true,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  safe?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <PageFx />
      <section className="ap-head">
        <Rain />
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="ap-lede">{lede}</p>
        {safe || children ? (
          <div className="ap-meta">
            {safe ? <SafeBadge /> : null}
          </div>
        ) : null}
        {children ? <div className="ap-actions">{children}</div> : null}
      </section>
    </>
  );
}
