import { useEffect } from 'react'
import { KineticTuner } from './components/KineticTuner'
import { Marquee } from './components/Marquee'
import { Navbar } from './components/Navbar'
import { content } from './content'
import { ScrollTrigger } from './lib/gsap'
import { tunerEnabled } from './lib/kineticTuning'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { WhatIDo } from './sections/WhatIDo'

export default function App() {
  // Webfonts change line heights; re-measure the pins once they are in.
  useEffect(() => {
    void document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* Each opaque layer slides up over the pinned screen before it. */}
        <div className="relative z-10 bg-bg">
          <WhatIDo />
          <div className="relative z-10 bg-bg">
            <Marquee items={content.skills} />
            <About />
            <Experience />
            <Projects />
            <Contact />
          </div>
        </div>
      </main>
      {/* Temporary: settings for the hero name animation (dev, or ?tune). */}
      {tunerEnabled && <KineticTuner />}
    </>
  )
}
