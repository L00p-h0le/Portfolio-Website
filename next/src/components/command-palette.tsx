"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { ArrowUpRight, MagnifyingGlass } from "@phosphor-icons/react";
import { buildSearchIndex, type SearchEntry, type SearchGroup } from "@/lib/search";

const groups: SearchGroup[] = ["Pages", "Projects", "Links"];
const index = buildSearchIndex();

/** Plain substring match over label + keywords; predictable for a small index. */
function paletteFilter(value: string, search: string, keywords?: string[]) {
  const haystack = [value, ...(keywords ?? [])].join(" ").toLowerCase();
  return haystack.includes(search.trim().toLowerCase()) ? 1 : 0;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(entry: SearchEntry) {
    setOpen(false);
    if (entry.href.startsWith("mailto:")) {
      window.location.assign(entry.href);
    } else if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(entry.href);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search the site"
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-9 items-center gap-2 rounded-full px-2.5 text-muted transition-colors hover:bg-raised hover:text-ink"
      >
        <MagnifyingGlass size={18} aria-hidden />
        <kbd className="hidden rounded-md border border-line bg-surface px-1.5 font-mono text-[11px] leading-5 text-quiet sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Search the site"
        overlayClassName="fixed inset-0 z-50 bg-bg/60 backdrop-blur-sm"
        contentClassName="fixed inset-x-4 top-[12vh] z-50 mx-auto max-w-lg overflow-hidden rounded-card border border-line bg-surface/90 shadow-2xl backdrop-blur-xl outline-none"
        loop
        filter={paletteFilter}
      >
        <div className="flex items-center gap-2 border-b border-line px-4">
          <MagnifyingGlass size={18} className="shrink-0 text-quiet" aria-hidden />
          <Command.Input
            placeholder="Search pages, projects, links…"
            className="h-13 w-full bg-transparent text-base text-ink outline-none placeholder:text-quiet"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 font-mono text-[11px] leading-5 text-quiet sm:inline-block">
            esc
          </kbd>
        </div>
        <Command.List className="max-h-[min(60vh,380px)] overflow-y-auto p-2 [scrollbar-width:thin]">
          <Command.Empty className="px-3 py-8 text-center text-sm text-muted">
            No matches. Try “projects”, “résumé”, or “contact”.
          </Command.Empty>
          {groups.map((group) => (
            <Command.Group
              key={group}
              heading={group}
              className="mb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-quiet [&_[cmdk-group-heading]]:uppercase"
            >
              {index
                .filter((entry) => entry.group === group)
                .map((entry) => (
                  <Command.Item
                    key={entry.id}
                    value={entry.label}
                    keywords={entry.keywords}
                    onSelect={() => go(entry)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm text-ink data-[selected=true]:bg-raised"
                  >
                    <span className="font-medium">{entry.label}</span>
                    <span className="flex items-center gap-1 font-mono text-xs text-quiet">
                      {entry.hint}
                      {entry.external ? <ArrowUpRight size={12} aria-hidden /> : null}
                    </span>
                  </Command.Item>
                ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command.Dialog>
    </>
  );
}
