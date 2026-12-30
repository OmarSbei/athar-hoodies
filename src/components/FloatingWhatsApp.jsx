import { WHATSAPP_NUMBER } from '../data/colors';
import { WhatsApp } from './Icons';
import { useLanguage } from '../LanguageContext';

export default function FloatingWhatsApp() {
  const { t } = useLanguage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Athar! I have a question about a custom hoodie.'
  )}`;

  return (
    <a
      className="whatsapp-float"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('floating.aria')}
    >
      <WhatsApp size={24} />
      <span className="whatsapp-float__tip">{t('floating.tip')}</span>
    </a>
  );
}
