export type ProjectColor = "pink" | "green" | "blue";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectSection {
  title: string;
  text?: string;
  bullets?: string[];
  link?: ProjectLink;
}

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Project {
  slug: string;
  name: string;
  category: string;
  image: ProjectImage;
  summary: string;
  description: string;
  stack: string[];
  live: string;
  repo: string;
  status: string;
  color: ProjectColor;
  lead: string;
  intro: string;
  facts: [string, string][];
  sections: ProjectSection[];
}

export type ToolCategory = "frontend" | "web3" | "workflow";

export interface Tool {
  name: string;
  category: ToolCategory;
  /** Short text mark shown in the chip; `markIcon` replaces it with an icon. */
  mark: string;
  markIcon?: "github" | "code" | "braces";
}

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}
