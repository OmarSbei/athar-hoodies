import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Reveal from './Reveal';
import { ArrowRight, ArrowUpRight } from './Icons';
import { useLanguage } from '../LanguageContext';

export default function Story() {
  const { t } = useLanguage();
  const pillars = t('story.pillars');
  const visualRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], reduceMotion ? ['0%', '0%'] : ['-4%', '4%']);

  const paragraph = t('story.paragraph');
  const title = t('story.title');

  function Word({ children, progress, range }) {
    const opacity = useTransform(progress, range, [0.16, 1]);
    return (
      <motion.span className="scroll-word" style={{ opacity: reduceMotion ? 1 : opacity }}>
        {children}{' '}
      </motion.span>
    );
  }

  function ScrollWords({ text, className = '' }) {
    const ref = useRef(null);
    const { scrollYProgress: p } = useScroll({
      target: ref,
      offset: ['start 0.86', 'end 0.58'],
    });
    const words = text.split(' ');

    return (
      <p ref={ref} className={className}>
        {words.map((word, index) => (
          <Word
            key={`${word}-${index}`}
            progress={p}
            range={[index / words.length, (index + 1) / words.length]}
          >
            {word}
          </Word>
        ))}
      </p>
    );
  }

  return (
    <section className="story section--cream" id="craft" aria-labelledby="craft-title">
      <div className="container">
        <div className="section-top">
          <p className="eyebrow eyebrow--wine">{t('story.eyebrow')}</p>
          <p className="section-top__note">{t('story.note')}</p>
        </div>

        <div className="story__statement">
          <Reveal as="h2" className="story__heading display" id="craft-title">
            {title[0]}
            <br />
            <em>{title[1]}</em>
          </Reveal>
          <ScrollWords text={paragraph} className="story__paragraph" />
        </div>

        <div className="story__grid">
          <Reveal className="story__visual" y={52} duration={1.05}>
            <figure className="editorial-frame" ref={visualRef}>
              <div className="editorial-frame__image">
                <motion.img
                  src="/images/customise.png"
                  alt={t('story.imageAlt')}
                  loading="lazy"
                  style={{ y: imageY }}
                />
              </div>
              <figcaption>
                <span>{t('story.fromJournal')}</span>
                <a
                  href="https://www.instagram.com/atharhoodies/p/DhP1e3hBWq4/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('story.viewPost')}
                  <ArrowUpRight size={14} />
                </a>
              </figcaption>
            </figure>
            <div className="story__stamp" aria-hidden="true">
              <span className="story__stamp-ar">أثر</span>
              <span className="story__stamp-text">{t('story.stamp')}</span>
            </div>
          </Reveal>

          <div className="story__copy">
            <Reveal>
              <p className="eyebrow eyebrow--wine">{t('story.customiseEyebrow')}</p>
              <h3 className="story__subheading">
                {t('story.customiseTitle').split('—')[0]}
                <em>{t('story.customiseTitle').includes('—') ? t('story.customiseTitle').split('—')[1] : ''}</em>
              </h3>
              <p className="story__body">{t('story.customiseBody')}</p>
            </Reveal>


            <Reveal delay={0.16}>
              <a href="#order" className="text-link text-link--wine">
                {t('story.start')}
                <ArrowRight size={18} />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
