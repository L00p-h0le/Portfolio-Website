import type { Project } from "@/data/types";
import { site } from "@/data/site";
import { absolute } from "./metadata";

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absolute("/#person"),
    name: site.name,
    jobTitle: site.role,
    url: absolute("/"),
    email: `mailto:${site.email}`,
    sameAs: [site.github, site.linkedin],
    knowsAbout: ["React", "TypeScript", "Solidity", "Web3"],
  };
}

export function softwareSourceCodeJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.summary,
    url: absolute(`/projects/${project.slug}`),
    codeRepository: project.repo,
    programmingLanguage: project.stack,
    applicationCategory: project.category,
    author: { "@id": absolute("/#person") },
  };
}
