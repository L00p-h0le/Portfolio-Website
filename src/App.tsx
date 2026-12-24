import { useEffect } from 'react'
import { KineticTuner } from './components/KineticTuner'
import { Navbar } from './components/Navbar'
import { ScrollTrigger } from './lib/gsap'
import { tunerEnabled } from './lib/kineticTuning'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { Skills } from './sections/Skills'
import { TechStack } from './sections/TechStack'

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
        {/* An opaque layer that slides up over the pinned hero. */}
        <div className="relative z-10 bg-bg">
          <About />
          <Projects />
          <TechStack />
          <Experience />
          <Skills />
          <Contact />
        </div>
      </main>
      {/* Temporary: settings for the hero name animation (dev, or ?tune). */}
      {tunerEnabled && <KineticTuner />}
    </>
  )
}
