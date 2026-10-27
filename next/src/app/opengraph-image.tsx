import { site } from "@/data/site";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `${site.name} — ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: site.availability,
    title: site.name,
    subtitle: `${site.role} · ${site.roleDetail}`,
    tags: ["UNIDEX", "BeginnerChef", "G33K"],
  });
}
