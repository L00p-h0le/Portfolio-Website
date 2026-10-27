import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, GithubLogo, Globe } from "@phosphor-icons/react/dist/ssr";
import type { Project } from "@/data/types";
import { cx } from "@/lib/cx";
import { TagList } from "./tag-list";

const iconLink =
  "grid size-9 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-accent/60 hover:text-ink";

export function BrowserBar({ host }: { host: string }) {
  return (
    <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-line bg-raised/70 px-3.5 py-2">
      <span className="size-2.5 rounded-full bg-line" />
      <span className="size-2.5 rounded-full bg-line" />
      <span className="size-2.5 rounded-full bg-line" />
      <span className="ml-2 flex-1 truncate rounded-md bg-bg/60 px-2 py-0.5 font-mono text-[11px] text-quiet">
        {host}
      </span>
      <ArrowUpRight size={12} className="text-quiet" />
    </div>
  );
}

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const host = new URL(project.live).hostname;
  const href = `/projects/${project.slug}`;

  return (
    <article
      style={{ "--tint": `var(--tint-${project.color})` } as CSSProperties}
      className={cx(
        "card group relative flex flex-col overflow-hidden transition-[transform,box-shadow] duration-300 ease-out-expo hover:card-hover motion-safe:hover:-translate-y-0.5",
        featured ? "md:col-span-3 md:row-span-2" : "md:col-span-2",
      )}
    >
      {/* Stretched link keeps the whole card clickable without nesting anchors. */}
      <Link href={href} className="absolute inset-0 z-10 rounded-card" aria-label={`Explore ${project.name}`} />

      <div className={cx("tint-wash", featured && "flex flex-col md:flex-1")}>
        <BrowserBar host={host} />
        <div className={cx("px-4 pt-4", featured && "sm:px-6 sm:pt-6 md:flex md:min-h-0 md:flex-1 md:flex-col")}>
          <div
            className={cx(
              "overflow-hidden rounded-t-xl border border-b-0 border-line bg-surface shadow-[0_-1px_0_rgb(255_255_255/0.4)_inset]",
              featured && "md:min-h-0 md:flex-1",
            )}
          >
            <Image
              src={project.image.src}
              width={project.image.width}
              height={project.image.height}
              alt={project.image.alt}
              sizes={featured ? "(max-width: 768px) 100vw, 560px" : "(max-width: 768px) 100vw, 380px"}
              className={cx(
                "w-full object-cover object-top transition-transform duration-500 ease-out-expo motion-safe:group-hover:scale-[1.015]",
                featured ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-[300px]" : "aspect-[16/9]",
              )}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 border-t border-line p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className={cx("font-semibold text-ink", featured ? "text-xl" : "text-lg")}>{project.name}</h3>
          <span className="font-mono text-xs text-quiet">
            {project.category} <span aria-hidden="true">·</span> {project.status}
          </span>
        </div>
        <p className="text-[15px] text-muted">{project.description}</p>
        <TagList items={project.stack} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-ink">
            Behind the build
            <ArrowRight
              size={14}
              aria-hidden
              className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
            />
          </span>
          <div className="relative z-20 flex gap-1.5">
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.name} live demo`}
              className={iconLink}
            >
              <Globe size={16} aria-hidden />
            </a>
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.name} source on GitHub`}
              className={iconLink}
            >
              <GithubLogo size={16} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
