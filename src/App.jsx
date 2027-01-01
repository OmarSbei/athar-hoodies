import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLanguage } from './LanguageContext';
import { motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Story from './components/Story';
import Process from './components/Process';
import Faq from './components/Faq';
import OrderStudio from './components/OrderStudio';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';

export default function App() {
  const { t, lang } = useLanguage();
  const { scrollYProgress } = useScroll();
  const [swiping, setSwiping] = useState(false);
  const previousLang = useRef(lang);
  useEffect(() => {
    if (previousLang.current !== lang) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) {
        previousLang.current = lang;
        return;
      }
      setSwiping(true);
      const timer = window.setTimeout(() => setSwiping(false), 400);
      previousLang.current = lang;
      return () => window.clearTimeout(timer);
    }
  }, [lang]);
  const progress = useSpring(scrollYProgress, { stiffness: 130, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;
    let rafId = 0;

    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
      });
      window.__atharLenis = lenis;

      const raf = (time) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    const scrollToHash = (target) => {
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.25 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };

    const onDocumentClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      const menuWasOpen = document.body.classList.contains('menu-open');
      if (menuWasOpen) {
        document.body.classList.remove('menu-open');
        window.setTimeout(() => scrollToHash(target), 90);
      } else {
        scrollToHash(target);
      }
      if (window.history.replaceState) window.history.replaceState(null, '', hash);
    };

    document.addEventListener('click', onDocumentClick);

    return () => {
      document.removeEventListener('click', onDocumentClick);
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove('menu-open');
      if (lenis) {
        lenis.destroy();
        delete window.__atharLenis;
      }
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#order">
        {t('studio.skip')}
      </a>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Story />
        <Process />
        <Faq />
        <OrderStudio />
      </main>
      <Footer />
      <AnimatePresence>
        {swiping && (
          <motion.div
            key={lang}
            className="lang-swipe"
            aria-hidden="true"
            role="presentation"
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: lang === 'ar' ? '100%' : '-100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>
      <FloatingWhatsApp />
    </>
  );
}
