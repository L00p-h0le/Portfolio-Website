import { getProject, projects } from "@/data/projects";
import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

const tints = { pink: "#ec96ac", green: "#96d4ac", blue: "#96bade" } as const;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  return [{ id: "card", alt: project ? `${project.name} — ${project.summary}` : "Project", size: ogSize, contentType }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug) ?? projects[0];
  return ogCard({
    eyebrow: `${project.category} · ${project.status}`,
    title: project.name,
    subtitle: project.summary,
    tags: project.stack,
    tint: tints[project.color],
  });
}
