import { projects } from "@/data/projects";
import { site } from "@/data/site";

export type SearchGroup = "Pages" | "Projects" | "Links";

export interface SearchEntry {
  id: string;
  label: string;
  hint: string;
  href: string;
  group: SearchGroup;
  keywords: string[];
  external?: boolean;
}

/** Single source of truth for the command palette: pages, every project, and outbound links. */
export function buildSearchIndex(): SearchEntry[] {
  const pages: SearchEntry[] = [
    { id: "home", label: "Home", hint: "Page", href: "/", group: "Pages", keywords: ["start", "top"] },
    { id: "work", label: "Selected work", hint: "Section", href: "/#work", group: "Pages", keywords: ["projects", "portfolio"] },
    { id: "about", label: "About me", hint: "Section", href: "/#about", group: "Pages", keywords: ["bio", "person"] },
    { id: "approach", label: "How I approach a build", hint: "Section", href: "/#approach", group: "Pages", keywords: ["process", "testing"] },
    { id: "tools", label: "My toolbox", hint: "Section", href: "/#tools", group: "Pages", keywords: ["skills", "stack", "technologies"] },
    { id: "services", label: "Services", hint: "Section", href: "/#services", group: "Pages", keywords: ["freelance", "help"] },
    { id: "contact", label: "Get in touch", hint: "Section", href: "/#contact", group: "Pages", keywords: ["email", "hire", "contact"] },
  ];

  const projectEntries: SearchEntry[] = projects.map((p) => ({
    id: `project-${p.slug}`,
    label: p.name,
    hint: p.category,
    href: `/projects/${p.slug}`,
    group: "Projects",
    keywords: [p.category, p.status, ...p.stack],
  }));

  const links: SearchEntry[] = [
    { id: "resume", label: "Résumé", hint: "PDF", href: site.resume, group: "Links", keywords: ["cv", "resume"], external: true },
    { id: "github", label: "GitHub", hint: `@${site.handle}`, href: site.github, group: "Links", keywords: ["code", "repositories"], external: true },
    { id: "linkedin", label: "LinkedIn", hint: "Profile", href: site.linkedin, group: "Links", keywords: ["network"], external: true },
    { id: "email", label: "Email", hint: site.email, href: `mailto:${site.email}`, group: "Links", keywords: ["mail", "contact"], external: true },
  ];

  return [...pages, ...projectEntries, ...links];
}
