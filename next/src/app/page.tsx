import { About } from "@/components/about";
import { Approach } from "@/components/approach";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Seam, Section } from "@/components/section";
import { Services } from "@/components/services";
import { Toolbox } from "@/components/toolbox";
import { WorkGrid } from "@/components/work-grid";
import { toolbox } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Seam />
      <About />
      <WorkGrid />
      <Seam />
      <Approach />
      <Section id="tools" heading={toolbox.heading} note={toolbox.note}>
        <Toolbox />
      </Section>
      <Services />
      <Seam />
      <Contact />
    </>
  );
}
