"use client";

import { useState } from "react";
import { BracketsCurly, Code, GithubLogo } from "@phosphor-icons/react";
import { toolbox } from "@/data/site";
import type { ToolCategory } from "@/data/types";
import { cx } from "@/lib/cx";

type Filter = "all" | ToolCategory;

const markIcons = {
  github: GithubLogo,
  code: Code,
  braces: BracketsCurly,
} as const;

const markTone: Record<ToolCategory, string> = {
  frontend: "bg-accent-bg text-accent",
  web3: "bg-[rgb(var(--tint-blue)/0.16)] text-ink",
  workflow: "bg-raised text-muted",
};

export function Toolbox() {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = toolbox.tools.filter((t) => filter === "all" || t.category === filter);

  return (
    <>
      <div role="group" aria-label="Filter technologies" className="mb-5 flex flex-wrap gap-2">
        {toolbox.filters.map((f) => {
          const active = f.id === filter;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id as Filter)}
              className={cx(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-surface text-muted hover:border-accent/60 hover:text-ink",
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4" aria-label="Toolbox technologies">
        {toolbox.tools.map((tool) => {
          const hidden = filter !== "all" && tool.category !== filter;
          const Icon = tool.markIcon ? markIcons[tool.markIcon] : null;
          return (
            <li
              key={tool.name}
              hidden={hidden}
              className="card flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-[transform,box-shadow] duration-200 ease-out-expo hover:card-hover motion-safe:hover:-translate-y-0.5"
            >
              <span
                aria-hidden="true"
                className={cx(
                  "grid size-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-semibold",
                  markTone[tool.category],
                )}
              >
                {Icon ? <Icon size={16} /> : tool.mark}
              </span>
              {tool.name}
            </li>
          );
        })}
      </ul>

      <p role="status" aria-live="polite" className="sr-only">
        {visible.length} technologies shown.
      </p>
    </>
  );
}
