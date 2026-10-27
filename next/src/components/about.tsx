import type { ReactNode } from "react";
import { Code, Cube } from "@phosphor-icons/react/dist/ssr";
import { about } from "@/data/site";
import { Reveal } from "./reveal";
import { Section } from "./section";

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-0.5 align-baseline text-[0.88em] leading-tight font-medium text-ink">
      {children}
    </span>
  );
}

export function About() {
  return (
    <Section id="about" heading={about.heading} note={about.note}>
      <Reveal>
        <div className="max-w-[62ch] space-y-4 text-[17px] leading-[1.75] text-muted">
          <p>
            Hey, I’m Prabhat. I work with{" "}
            <Chip>
              <Code size={14} aria-hidden />
              React
            </Chip>
            ,{" "}
            <Chip>
              <span className="font-mono text-[0.8em] text-accent">TS</span>
              TypeScript
            </Chip>
            , and{" "}
            <Chip>
              <Cube size={14} aria-hidden />
              Solidity
            </Chip>{" "}
            to turn ideas into things you can actually use.
          </p>
          {about.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
