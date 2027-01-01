import { useLanguage } from '../LanguageContext';

export default function Hoodie({ color, className = '' }) {
  const { isArabic } = useLanguage();
  const alt = isArabic
    ? `هودي أثر مخصص بلون ${color.name}`
    : `${color.name} custom hoodie by Athar`;

  return (
    <img
      className={className}
      src={`/images/hoodies/${color.id}.webp`}
      alt={alt}
      width="880"
      height="1184"
      loading="lazy"
      decoding="async"
    />
  );
}
