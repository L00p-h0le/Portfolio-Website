import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { contact, mailto, site } from "@/data/site";
import { Button } from "./button";
import { CopyEmailButton } from "./copy-email-button";
import { AvailabilityPill } from "./hero";
import { Reveal } from "./reveal";

const choice =
  "inline-flex items-center gap-1 text-sm font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-accent";

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden px-5 py-16 text-center sm:px-8 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_100%,rgb(var(--glow)/0.16),transparent_70%)]"
      />
      <Reveal className="relative mx-auto flex max-w-[48ch] flex-col items-center gap-6">
        <AvailabilityPill label={contact.pill} />
        <h2 id="contact-heading" className="text-[clamp(2.3rem,5vw,3.3rem)]">
          {contact.heading[0]}
          <br />
          <span className="italic">{contact.heading[1]}</span>
        </h2>
        <p className="text-muted">
          {contact.text[0]}
          <br />
          {contact.text[1]}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button href={mailto.hello}>
            Say hello
            <ArrowUpRight size={15} aria-hidden />
          </Button>
          <CopyEmailButton email={site.email} />
        </div>
        <a href={mailto.hello} className="font-mono text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
          {site.email}
        </a>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <a href={mailto.role} className={choice}>
            {contact.hiring}
            <ArrowUpRight size={13} aria-hidden />
          </a>
          <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
          <a href={mailto.project} className={choice}>
            {contact.project}
            <ArrowUpRight size={13} aria-hidden />
          </a>
          <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
          <a href={site.resume} target="_blank" rel="noopener noreferrer" className={choice}>
            Résumé
            <ArrowUpRight size={13} aria-hidden />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
