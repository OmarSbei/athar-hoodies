import { useLanguage } from '../LanguageContext';

export default function Marquee() {
  const { t } = useLanguage();
  const items = t('marquee');
  return (
    <div className="marquee-wrap" aria-hidden="true">
      <div className="marquee">
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <div className="marquee__group" key={copy}>
              {items.map((item) => (
                <span className="marquee__item" key={`${copy}-${item}`}>
                  {item}
                  <i className="diamond" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
