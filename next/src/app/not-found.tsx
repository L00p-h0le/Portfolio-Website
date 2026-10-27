import type { Metadata } from "next";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/button";
import { notFound } from "@/data/site";

export const metadata: Metadata = {
  title: notFound.title,
  description: notFound.description,
};

export default function NotFound() {
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <p className="font-mono text-xs tracking-[0.12em] text-quiet uppercase">404</p>
      <h1 className="mt-3 text-[clamp(2.5rem,6vw,4rem)]">{notFound.heading}</h1>
      <p className="mt-4 max-w-[48ch] text-muted">{notFound.text}</p>
      <div className="mt-8">
        <Button href="/">
          <ArrowLeft size={15} aria-hidden />
          {notFound.action}
        </Button>
      </div>
    </section>
  );
}
