import Reveal from './Reveal';
import { ArrowRight } from './Icons';
import { useLanguage } from '../LanguageContext';

export default function Process() {
  const { t } = useLanguage();
  const steps = t('process.steps');
  return (
    <section className="process section--wine" id="process" aria-labelledby="process-title">
      <div className="process__glow" aria-hidden="true" />
      <div className="container">
        <div className="section-top section-top--light">
          <p className="eyebrow eyebrow--gold">{t('process.eyebrow')}</p>
          <p className="section-top__note">{t('process.note')}</p>
        </div>

        <div className="process__head">
          <Reveal as="h2" className="display display--light" id="process-title">
            {t('process.title')[0]}
            <br />
            <em>{t('process.title')[1]}</em>
          </Reveal>
          <Reveal delay={0.12} className="process__intro">
            <p>{t('process.intro')}</p>
            <a href="#order" className="text-link text-link--gold">
              {t('process.openStudio')}
              <ArrowRight size={18} />
            </a>
          </Reveal>
        </div>

        <div className="process__steps">
          <span className="process__line" aria-hidden="true" />
          {steps.map((step, index) => (
            <Reveal className="process-step" key={step.title} delay={index * 0.1} y={40}>
              <div className="process-step__top">
                <span className="process-step__diamond" aria-hidden="true" />
              </div>
              <h3 className="process-step__title">{step.title}</h3>
              <p className="process-step__text">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
