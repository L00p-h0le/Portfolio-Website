import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { projects } from "@/data/projects";
import { site, work } from "@/data/site";
import { ProjectCard } from "./project-card";
import { Reveal } from "./reveal";
import { Section } from "./section";

export function WorkGrid() {
  return (
    <Section
      id="work"
      heading={work.heading}
      description={work.description}
      aside={
        <a
          href={site.repositories}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
        >
          {work.allRepositories}
          <ArrowUpRight size={13} aria-hidden />
        </a>
      }
    >
      <div className="grid gap-4 md:grid-cols-5">
        {projects.map((project, index) => (
          <Reveal key={project.slug} delay={index * 0.08} className={index === 0 ? "md:col-span-3 md:row-span-2 flex" : "md:col-span-2 flex"}>
            <ProjectCard project={project} featured={index === 0} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
