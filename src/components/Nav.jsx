import { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Close } from './Icons';
import { useLanguage } from '../LanguageContext';

export default function Nav() {
  const { t, lang, setLang, isArabic } = useLanguage();
  const links = t('nav.links');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    document.body.classList.toggle('menu-open', open);
    return () => document.body.classList.remove('menu-open');
  }, [open]);

  const goFromMenu = (event, href) => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    window.setTimeout(() => {
      const target = document.querySelector(href);
      if (!target) return;
      const lenis = window.__atharLenis;
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.2 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (window.history.replaceState) window.history.replaceState(null, '', href);
    }, 140);
  };

  const toggleLanguage = () => setLang(isArabic ? 'en' : 'ar');

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
        <a className="nav__brand" href="#top" aria-label={t('nav.brandAria')} onClick={() => setOpen(false)}>
          <img src="/images/athar-mark.png" alt="" className="nav__mark" />
          <span className="nav__wordmark">
            <span className="nav__latin">ATHAR</span>
          </span>
        </a>

        <nav className="nav__links" aria-label={t('nav.mainAria')}>
          {links.map((link) => (
            <a key={link.href} href={link.href} className="nav__link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="nav__lang" onClick={toggleLanguage} aria-label={t('nav.language')}>
            {isArabic ? t('nav.switchToEnglish') : t('nav.switchToArabic')}
          </button>
          <a href="#order" className="nav__cta">
            {t('nav.cta')}
            <ArrowUpRight size={16} />
          </a>
          <button
            type="button"
            className="nav__toggle"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close /> : <span className="nav__burger" aria-hidden="true"><i /><i /></span>}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-menu__inner">
              <p className="eyebrow eyebrow--gold">ATHAR · أثر</p>
              <nav className="mobile-menu__links" aria-label={t('nav.mainAria')}>
                {links.map((link) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={(event) => goFromMenu(event, link.href)}
                    initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {link.label}
                  </motion.a>
                ))}
              </nav>
              <div className="mobile-menu__foot">
                <button type="button" className="nav__lang nav__lang--mobile" onClick={toggleLanguage}>
                  {isArabic ? t('nav.switchToEnglish') : t('nav.switchToArabic')}
                </button>
                <a href="#order" className="btn btn--gold" onClick={(event) => goFromMenu(event, '#order')}>
                  {t('nav.startPiece')}
                  <ArrowUpRight size={17} />
                </a>
                <p>{t('nav.mobileFoot')}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
