"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "@phosphor-icons/react";

/** Both icons render; CSS picks one, so there is no mount flicker or hydration mismatch. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggle() {
    const current =
      resolvedTheme ?? document.documentElement.getAttribute("data-theme") ?? "dark";
    setTheme(current === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink"
    >
      <Sun size={18} weight="regular" className="hidden dark:block" aria-hidden />
      <Moon size={18} weight="regular" className="dark:hidden" aria-hidden />
    </button>
  );
}
