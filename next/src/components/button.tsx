import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary";

const base =
  "inline-flex items-center gap-2 rounded-full px-4.5 py-2.5 text-sm font-medium leading-none transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out-expo motion-safe:hover:-translate-y-0.5";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-bg hover:bg-accent hover:text-accent-ink",
  secondary: "border border-line bg-surface text-ink hover:border-accent/60 hover:bg-raised",
};

interface ButtonProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
  variant?: Variant;
  external?: boolean;
  children: ReactNode;
}

export function Button({ href, variant = "primary", external, className, children, ...rest }: ButtonProps) {
  const cls = cx(base, variants[variant], className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("#")) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

const textLink =
  "group/link inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent [&>svg]:transition-transform [&>svg]:duration-200 motion-safe:hover:[&>svg]:translate-x-0.5";

export function TextLink({ href, external, className, children, ...rest }: ButtonProps) {
  const cls = cx(textLink, className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("#")) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}
