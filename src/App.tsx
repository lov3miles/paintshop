import { useEffect } from 'react';
import { Booking } from './components/Booking';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { PaintDefs } from './components/paint/PaintDefs';
import { PourIntro } from './components/paint/PourIntro';
import { Portfolio } from './components/portfolio/Portfolio';
import { Services } from './components/Services';
import { ColorStudio } from './components/studio/ColorStudio';
import { initSmoothScroll, scrollToId } from './lib/scroll';

export default function App() {
  useEffect(() => {
    const cleanup = initSmoothScroll();
    if (location.hash) requestAnimationFrame(() => scrollToId(location.hash.slice(1)));
    return cleanup;
  }, []);

  return (
    <>
      <PaintDefs />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
        К содержанию
      </a>
      <Header />
      <main id="main">
        <PourIntro>
          <Hero />
        </PourIntro>
        <Services />
        <ColorStudio />
        <Marquee />
        <Portfolio />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
