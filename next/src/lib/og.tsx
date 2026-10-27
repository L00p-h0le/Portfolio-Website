import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const ogSize = { width: 1200, height: 630 };

const palette = {
  bg: "#101110",
  surface: "#171917",
  ink: "#eeeae2",
  muted: "#a1a69f",
  line: "#292d29",
  accent: "#a8cbb5",
};

async function fonts() {
  const dir = join(process.cwd(), "src", "assets", "fonts");
  const [serif, sans] = await Promise.all([
    readFile(join(dir, "instrument-serif.ttf")),
    readFile(join(dir, "dm-sans-semibold.ttf")),
  ]);
  return [
    { name: "Instrument Serif", data: serif, style: "normal" as const, weight: 400 as const },
    { name: "DM Sans", data: sans, style: "normal" as const, weight: 600 as const },
  ];
}

interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  tags?: readonly string[];
  tint?: string;
}

/** Shared social-card layout for the home page and every project page. */
export async function ogCard({ eyebrow, title, subtitle, tags = [], tint = palette.accent }: OgCardProps) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: palette.bg,
          color: palette.ink,
          fontFamily: "DM Sans",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -220,
            right: -160,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: `radial-gradient(circle, ${tint}33 0%, ${tint}00 68%)`,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: palette.muted }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, background: palette.accent }} />
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: title.length > 18 ? 88 : 120,
              lineHeight: 1,
              letterSpacing: -1,
            }}
          >
            {title}
            <span style={{ color: palette.accent }}>.</span>
          </div>
          <div style={{ fontSize: 32, color: palette.muted, maxWidth: 900, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 10 }}>
            {tags.map((tag) => (
              <div
                key={tag}
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: `1px solid ${palette.line}`,
                  background: palette.surface,
                  fontSize: 20,
                  color: palette.muted,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 22, color: palette.muted }}>{`@${site.handle}`}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}
