import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from './Icons';
import { EASE } from './Reveal';
import { useLanguage } from '../LanguageContext';

export default function Hero() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  const bgScale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1.15, 1.15] : [1.15, 1.36]);
  const bgY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 110]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], reduceMotion ? [1, 1] : [1, 0]);
  const shadeOpacity = useTransform(scrollYProgress, [0, 1], [0.55, 0.9]);

  const lines = t('hero.title');

  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <motion.img
          src="/images/coming-soon.png"
          alt=""
          className="hero__bg-image"
          width="460"
          height="467"
          fetchPriority="high"
          style={{ scale: bgScale, y: bgY }}
        />
        <motion.div className="hero__shade" style={{ opacity: shadeOpacity }} />
        <div className="hero__glow hero__glow--one" />
        <div className="hero__glow hero__glow--two" />
        <div className="hero__vignette" />
      </div>

      <div className="hero__frame" aria-hidden="true">
        <span className="hero__corner hero__corner--tl" />
        <span className="hero__corner hero__corner--tr" />
        <span className="hero__corner hero__corner--bl" />
        <span className="hero__corner hero__corner--br" />
      </div>

      <div className="hero__rail hero__rail--left" aria-hidden="true">
        <span>{t('hero.railLeftTop')}</span>
        <i />
        <span>{t('hero.railLeftBottom')}</span>
      </div>
      <div className="hero__rail hero__rail--right" aria-hidden="true">
        <span>{t('hero.railRight')}</span>
      </div>

      <motion.div className="hero__content" style={{ y: contentY, opacity: contentOpacity }}>
        <motion.img
          src="/images/athar-mark.png"
          alt=""
          className="hero__mark"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.86, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.3, delay: 0.15, ease: EASE }}
        />

        <motion.p
          className="hero__eyebrow"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
        >
          <span className="hero__eyebrow-line" />
          {t('hero.eyebrow')}
          <span className="hero__eyebrow-line" />
        </motion.p>

        <h1 className="hero__title" id="hero-title">
          {lines.map((line, index) => (
            <span className={`hero__line ${index === 1 ? 'hero__line--script' : ''}`} key={line}>
              <motion.span
                className="hero__line-inner"
                initial={reduceMotion ? false : { y: '112%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 1.15, delay: 0.42 + index * 0.14, ease: EASE }}
              >
                {index === 1 ? <em>{line}</em> : line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="hero__sub"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
        >
          {t('hero.sub')}
        </motion.p>

        <motion.div
          className="hero__actions"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.05, ease: EASE }}
        >
          <a href="#order" className="btn btn--gold btn--large">
            {t('hero.design')}
            <ArrowRight size={19} />
          </a>
          <a href="#craft" className="btn btn--ghost btn--large">
            {t('hero.discover')}
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#craft"
        className="hero__scroll"
        aria-label={t('hero.scroll')}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
      >
        <span className="hero__scroll-text">{t('hero.scroll')}</span>
        <span className="hero__scroll-line" aria-hidden="true">
          <motion.span
            animate={reduceMotion ? undefined : { y: ['-100%', '180%'] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
        <ArrowDown size={15} />
      </motion.a>

      <motion.div
        className="hero__signature"
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
      >
        <span className="hero__signature-ar">أثر</span>
        <span>{t('hero.signature')}</span>
      </motion.div>
    </section>
  );
}
