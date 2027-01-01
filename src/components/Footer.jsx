import { ArrowRight, ArrowUpRight, Instagram, WhatsApp } from './Icons';
import Reveal from './Reveal';
import { WHATSAPP_NUMBER } from '../data/colors';
import { useLanguage } from '../LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Athar! I would like to order a custom hoodie.'
  )}`;
  const quickLinks = t('footer.quickLinks');

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <Reveal>
            <p className="eyebrow eyebrow--gold">{t('footer.eyebrow')}</p>
            <h2 className="footer__title display display--light">
              {t('footer.title')[0]} <em>{t('footer.title')[1]}</em>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <a href="#order" className="btn btn--gold btn--large">
              {t('footer.button')}
              <ArrowRight size={19} />
            </a>
          </Reveal>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <img src="/images/athar-mark.png" alt="Athar" className="footer__mark" />
            <p className="footer__tagline">{t('footer.brandTagline')}</p>
          </div>

          <div className="footer__col">
            <p className="footer__label">{t('footer.explore')}</p>
            <nav className="footer__links" aria-label={t('footer.navAria')}>
              {quickLinks.map((label, index) => {
                const hrefs = ['#craft', '#process', '#order', '#instagram'];
                return (
                  <a key={label} href={hrefs[index]}>
                    {label}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="footer__col">
            <p className="footer__label">{t('footer.findUs')}</p>
            <div className="footer__links">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <WhatsApp size={17} />
                {t('footer.whatsapp')}
                <ArrowUpRight size={14} />
              </a>
              <a href="https://www.instagram.com/atharhoodies/" target="_blank" rel="noopener noreferrer">
                <Instagram size={17} />
                {t('footer.instagram')}
                <ArrowUpRight size={14} />
              </a>
              <p className="footer__place">{t('footer.place')}</p>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {year} {t('footer.copyright')}</span>
          <a href="#top">{t('footer.backToTop')}</a>
          <span className="footer__credit">
            Designed and developed by{' '}
            <a href="https://sbei-studio.netlify.app" target="_blank" rel="noopener noreferrer">
              Sbei Studio
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
