"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";

export function Monogram() {
  const [spinning, setSpinning] = useState(false);
  return (
    <button
      type="button"
      aria-label="Animate Prabhat’s monogram"
      onClick={() => setSpinning(true)}
      onAnimationEnd={() => setSpinning(false)}
      className={cx(
        "group relative grid size-22 place-items-center rounded-full border border-line bg-raised font-display text-[2.1rem] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6)] transition-transform duration-300 ease-out-expo motion-safe:hover:-rotate-6 sm:size-24 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
        spinning && "motion-safe:animate-spin-once",
      )}
    >
      <span className="translate-y-px">
        pr<span className="text-accent">.</span>
      </span>
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 grid size-7 place-items-center rounded-full bg-accent text-sm text-accent-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        ↻
      </span>
    </button>
  );
}
