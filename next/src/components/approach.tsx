import { ArrowRight, ArrowUpRight, BracketsCurly, Plus, Stack, TerminalWindow } from "@phosphor-icons/react/dist/ssr";
import { approach } from "@/data/site";
import { TextLink } from "./button";
import { Reveal } from "./reveal";
import { Section } from "./section";

const icons = {
  braces: BracketsCurly,
  terminal: TerminalWindow,
  stack: Stack,
} as const;

export function Approach() {
  return (
    <Section id="approach" heading={approach.heading} note={approach.note} description={approach.description}>
      <Reveal>
        <div className="card divide-y divide-line overflow-hidden">
          {approach.items.map((item) => {
            const Icon = icons[item.icon];
            return (
              <details key={item.title} className="group">
                <summary className="flex cursor-pointer items-center gap-4 px-5 py-4 text-ink transition-colors hover:bg-raised/60 [&::-webkit-details-marker]:hidden">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-bg text-accent">
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="flex-1 text-[17px] font-semibold">{item.title}</span>
                  <Plus
                    size={18}
                    aria-hidden
                    className="text-quiet transition-transform duration-300 ease-out-expo group-open:rotate-45"
                  />
                </summary>
                <div className="space-y-3 px-5 pb-5 pl-[4.25rem] text-muted">
                  <p>{item.text}</p>
                  <TextLink href={item.link.href} external={item.link.external}>
                    {item.link.label}
                    {item.link.external ? <ArrowUpRight size={14} aria-hidden /> : <ArrowRight size={14} aria-hidden />}
                  </TextLink>
                </div>
              </details>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}
