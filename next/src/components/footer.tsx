import { EnvelopeSimple, GithubLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import { footer, site } from "@/data/site";

const iconLink =
  "grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink";

export function Footer() {
  return (
    <footer className="border-t border-line px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xl text-ink">{site.name}</p>
          <p className="text-sm text-quiet">{footer.tagline}</p>
        </div>
        <div className="flex items-center gap-1">
          <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className={iconLink}>
            <GithubLogo size={18} aria-hidden />
          </a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className={iconLink}>
            <LinkedinLogo size={18} aria-hidden />
          </a>
          <a href={`mailto:${site.email}`} aria-label="Email Prabhat" className={iconLink}>
            <EnvelopeSimple size={18} aria-hidden />
          </a>
        </div>
        <p className="w-full font-mono text-xs text-quiet sm:w-auto">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
