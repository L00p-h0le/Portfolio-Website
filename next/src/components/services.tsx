import { Code, Cube, Stack } from "@phosphor-icons/react/dist/ssr";
import { services } from "@/data/site";
import { Reveal } from "./reveal";
import { Section } from "./section";

const icons = { code: Code, stack: Stack, cube: Cube } as const;

export function Services() {
  return (
    <Section id="services" heading={services.heading} description={services.description}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {services.items.map((item, index) => {
          const Icon = icons[item.icon];
          return (
            <Reveal key={item.title} delay={index * 0.07} className="flex">
              <li className="card flex w-full flex-col gap-3 p-5 transition-[transform,box-shadow] duration-300 ease-out-expo hover:card-hover motion-safe:hover:-translate-y-0.5">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-bg text-accent">
                  <Icon size={20} aria-hidden />
                </span>
                <h3 className="text-[17px] font-semibold text-ink">{item.title}</h3>
                <p className="text-[15px] text-muted">{item.text}</p>
              </li>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}
