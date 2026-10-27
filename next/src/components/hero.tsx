import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
} from "@phosphor-icons/react/dist/ssr";
import { mailto, site } from "@/data/site";
import { Button } from "./button";
import { HeroIntro } from "./hero-intro";
import { Monogram } from "./monogram";

const iconLink =
  "grid size-10 place-items-center rounded-full border border-line bg-surface text-muted transition-[transform,color,border-color] duration-200 ease-out-expo hover:border-accent/60 hover:text-ink motion-safe:hover:-translate-y-0.5";

export function Hero() {
  return (
    <section aria-labelledby="profile-name" className="px-5 pt-5 pb-12 sm:px-8 sm:pt-7 sm:pb-16">
      <HeroIntro
        cover={
          <div className="relative h-[150px] overflow-hidden rounded-card border border-line bg-raised sm:h-[200px] md:h-[232px]">
            <Image
              src={site.cover.src}
              width={site.cover.width}
              height={site.cover.height}
              alt={site.cover.alt}
              priority
              quality={80}
              sizes="(max-width: 1008px) 100vw, 960px"
              className="h-full w-full object-cover"
            />
          </div>
        }
        avatar={<Monogram />}
        pill={<AvailabilityPill />}
        identity={
          <div>
            <h1 id="profile-name" className="text-[clamp(2.5rem,6vw,4rem)]">
              {site.name}
              <span className="text-accent">.</span>
            </h1>
            <p className="mt-2 text-muted">
              {site.role} <span className="mx-1 text-quiet">·</span> {site.roleDetail}
            </p>
          </div>
        }
        handle={
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-muted transition-colors hover:border-accent/60 hover:text-ink"
          >
            @{site.handle}
            <ArrowUpRight size={12} aria-hidden />
          </a>
        }
        intro={
          <p className="max-w-[46ch] text-lg leading-relaxed text-ink text-balance sm:text-xl">
            <span className="font-display text-[1.35em] leading-tight italic">{site.intro[0]}</span>
            <br />
            <span className="text-muted">{site.intro[1]}</span>
          </p>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button href="#work">
              Explore my work
              <ArrowDown size={15} aria-hidden />
            </Button>
            <Button href={mailto.hello} variant="secondary">
              <EnvelopeSimple size={16} aria-hidden />
              Get in touch
            </Button>
            <div className="ml-auto flex gap-2 sm:ml-1">
              <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className={iconLink}>
                <GithubLogo size={18} aria-hidden />
              </a>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className={iconLink}>
                <LinkedinLogo size={18} aria-hidden />
              </a>
            </div>
          </div>
        }
      />
    </section>
  );
}

export function AvailabilityPill({ label = site.availability }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium whitespace-nowrap text-muted">
      <span
        aria-hidden="true"
        className="size-2 rounded-full bg-accent motion-safe:animate-pulse-dot"
      />
      {label}
    </span>
  );
}
