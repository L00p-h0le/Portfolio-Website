import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { nextProject } from "@/data/projects";
import { mailto } from "@/data/site";
import type { Project } from "@/data/types";
import { Button, TextLink } from "./button";
import { BrowserBar } from "./project-card";
import { Reveal } from "./reveal";
import { TagList } from "./tag-list";

export function CaseStudy({ project }: { project: Project }) {
  const next = nextProject(project.slug);
  const host = new URL(project.live).hostname;

  return (
    <article
      style={{ "--tint": `var(--tint-${project.color})` } as CSSProperties}
      className="px-5 py-10 sm:px-8 sm:py-14"
    >
      <header className="max-w-[680px]">
        <Link
          href="/#work"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to selected work
        </Link>
        <p className="mt-8 font-mono text-xs tracking-[0.12em] text-quiet uppercase">
          {project.category} <span aria-hidden="true">·</span> {project.status}
        </p>
        <h1 className="mt-3 text-[clamp(2.8rem,7vw,4.4rem)]">{project.name}</h1>
        <p className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-ink italic">{project.lead}</p>
        <p className="mt-5 text-[17px] leading-[1.75] text-muted">{project.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href={project.live} external>
            Open live demo
            <ArrowUpRight size={15} aria-hidden />
          </Button>
          <Button href={project.repo} external variant="secondary">
            <GithubLogo size={16} aria-hidden />
            View source
          </Button>
        </div>
      </header>

      <Reveal className="mt-12">
        <figure className="card overflow-hidden">
          <div className="tint-wash">
            <BrowserBar host={host} />
            <div className="px-4 pt-4 sm:px-8 sm:pt-8">
              <div className="overflow-hidden rounded-t-xl border border-b-0 border-line bg-surface">
                <Image
                  src={project.image.src}
                  width={project.image.width}
                  height={project.image.height}
                  alt={project.image.alt}
                  priority
                  sizes="(max-width: 1008px) 100vw, 960px"
                  className="w-full"
                />
              </div>
            </div>
          </div>
          <figcaption className="border-t border-line px-5 py-3 font-mono text-xs text-quiet">
            {project.name} <span aria-hidden="true">·</span> Application preview
          </figcaption>
        </figure>
      </Reveal>

      <Reveal className="mt-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          {project.facts.map(([label, value]) => (
            <div key={label} className="card px-5 py-4">
              <dt className="font-mono text-xs tracking-[0.12em] text-quiet uppercase">{label}</dt>
              <dd className="mt-1 font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <div className="mt-14 max-w-[680px] space-y-12">
        {project.sections.map((section) => (
          <Reveal key={section.title}>
            <section className="space-y-4">
              <h2 className="text-[clamp(1.6rem,3vw,2.1rem)]">{section.title}</h2>
              {section.text ? <p className="text-[17px] leading-[1.75] text-muted">{section.text}</p> : null}
              {section.bullets ? (
                <ul className="space-y-2 text-[17px] leading-[1.7] text-muted">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.8em] size-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.link ? (
                <TextLink href={section.link.href} external>
                  {section.link.label}
                  <ArrowUpRight size={14} aria-hidden />
                </TextLink>
              ) : null}
            </section>
          </Reveal>
        ))}
        <Reveal>
          <section className="space-y-4">
            <h2 className="text-[clamp(1.6rem,3vw,2.1rem)]">Built with</h2>
            <TagList items={project.stack} />
          </section>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <Link
          href={`/projects/${next.slug}`}
          className="card group flex items-center justify-between gap-4 px-6 py-5 transition-[transform,box-shadow] duration-300 ease-out-expo hover:card-hover motion-safe:hover:-translate-y-0.5"
        >
          <span>
            <span className="block font-mono text-xs tracking-[0.12em] text-quiet uppercase">Next project</span>
            <span className="mt-1 block font-display text-2xl text-ink">{next.name}</span>
          </span>
          <ArrowRight
            size={22}
            aria-hidden
            className="text-muted transition-transform duration-200 motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </Reveal>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-8">
        <p className="text-muted">Have a role or a project in mind?</p>
        <TextLink href={mailto.hello}>
          Let’s talk
          <ArrowUpRight size={14} aria-hidden />
        </TextLink>
      </div>
    </article>
  );
}
