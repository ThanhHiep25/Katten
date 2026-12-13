import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useRef, useState } from 'react';
import { Configurator } from './components/Configurator/Configurator';
import { CraftSection } from './components/CraftSection/CraftSection';
import { StickyHeadphone } from './components/ExhibitionStage/StickyHeadphone';
import { Footer } from './components/Footer/Footer';
import { Hero } from './components/Hero/Hero';
import { Navbar } from './components/Navbar/Navbar';
import { SpecsSection } from './components/SpecsSection/SpecsSection';
import { LanguageProvider } from './i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const exhibitionRef = useRef<HTMLDivElement | null>(null);
  const [selectedShell, setSelectedShell] = useState('al-dark');
  const [selectedWeave, setSelectedWeave] = useState('canvas-cream');
  const [tuningMode, setTuningMode] = useState<'flat' | 'warm' | 'stage'>('flat');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.querySelector(href);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el as HTMLElement, { duration: 1.2 });
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  return (
    <LanguageProvider>
      <Navbar />
      <main>
        <div ref={exhibitionRef} className="relative bg-[#F5F2EB]">
          <StickyHeadphone
            containerRef={exhibitionRef}
            selectedShell={selectedShell}
            selectedWeave={selectedWeave}
          />
          <Hero
            tuningMode={tuningMode}
            onChangeTuningMode={setTuningMode}
          />
          <CraftSection />
          <Configurator
            selectedShell={selectedShell}
            onSelectShell={setSelectedShell}
            selectedWeave={selectedWeave}
            onSelectWeave={setSelectedWeave}
          />
        </div>
        <SpecsSection
          tuningMode={tuningMode}
          onChangeTuningMode={setTuningMode}
        />
      </main>
      <Footer />
    </LanguageProvider>
  );
}

export default App;
