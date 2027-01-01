import Reveal from './Reveal';
import { useLanguage } from '../LanguageContext';

export default function Faq() {
  const { t } = useLanguage();
  const items = t('faq.items');

  return (
    <section className="faq section--cream" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <div className="section-top">
          <p className="eyebrow eyebrow--wine">{t('faq.eyebrow')}</p>
          <p className="section-top__note">{t('faq.note')}</p>
        </div>

        <div className="faq__head">
          <Reveal as="h2" className="faq__title display" id="faq-title">
            {t('faq.title')}
          </Reveal>
          <Reveal delay={0.1} className="faq__intro">
            <p>{t('faq.intro')}</p>
          </Reveal>
        </div>

        <div className="faq__list">
          {items.map((item, index) => (
            <Reveal key={item.q} delay={index * 0.04} y={24}>
              <details className="faq-item" open={index === 0}>
                <summary className="faq-item__summary">
                  <h3 className="faq-item__question">{item.q}</h3>
                  <span className="faq-item__icon" aria-hidden="true" />
                </summary>
                <p className="faq-item__answer">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
