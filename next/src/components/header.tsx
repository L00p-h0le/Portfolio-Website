import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { nav } from "@/data/site";
import { cx } from "@/lib/cx";
import { CommandPalette } from "./command-palette";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="glass sticky top-0 z-40 border-b border-line">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:h-18 sm:gap-4 sm:px-8">
        <Link
          href="/"
          aria-label="Prabhat, home"
          className="font-display text-[1.75rem] leading-none text-ink italic"
        >
          p<span className="text-accent">.</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-0.5 sm:gap-2">
          {nav.map((item) =>
            item.external ? (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cx(navLinkBase, "hidden sm:inline-flex")}
              >
                {item.label}
                <ArrowUpRight size={13} aria-hidden />
              </a>
            ) : (
              <Link key={item.href} href={item.href} className={navLink}>
                {item.label}
              </Link>
            ),
          )}
          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <CommandPalette />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

const navLinkBase =
  "items-center gap-1 rounded-full px-2 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink sm:px-2.5 sm:text-sm";
const navLink = cx("inline-flex", navLinkBase);
