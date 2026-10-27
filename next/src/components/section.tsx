import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

interface SectionProps {
  id: string;
  heading: string;
  note?: string;
  aside?: ReactNode;
  description?: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, heading, note, aside, description, className, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cx("px-5 py-12 sm:px-8 sm:py-16", className)}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id={headingId} className="text-[clamp(1.9rem,3.5vw,2.5rem)]">
          {heading}
        </h2>
        {note ? (
          <span className="hidden font-mono text-xs tracking-[0.12em] text-quiet uppercase sm:block">{note}</span>
        ) : null}
        {aside}
      </div>
      {description ? <p className="mb-8 max-w-[60ch] text-muted">{description}</p> : null}
      {children}
    </section>
  );
}

export function Seam() {
  return <div aria-hidden="true" className="seam mx-5 sm:mx-8" />;
}
