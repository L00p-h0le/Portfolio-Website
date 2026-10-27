"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { cx } from "@/lib/cx";

export function CopyEmailButton({ email }: { email: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setMessage("Email copied. Talk soon!");
    } catch {
      setCopied(false);
      setMessage(`Email: ${email}`);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setMessage(null);
      setCopied(false);
    }, 3200);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4.5 py-2.5 text-sm font-medium leading-none text-ink transition-[transform,background-color,border-color] duration-200 ease-out-expo hover:border-accent/60 hover:bg-raised motion-safe:hover:-translate-y-0.5"
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {copied ? "Copied" : "Copy email"}
      </button>
      <div
        role="status"
        aria-live="polite"
        className={cx(
          "pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 transition-[opacity,transform] duration-300 ease-out-expo",
          message ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        {message ? (
          <span className="card px-4 py-2 text-sm font-medium text-ink shadow-lg">{message}</span>
        ) : null}
      </div>
    </>
  );
}
