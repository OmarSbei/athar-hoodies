export default function Hoodie({ color, className = '' }) {
  return (
    <img
      className={className}
      src={`/images/hoodies/${color.id}.webp`}
      alt={`${color.name} hoodie`}
      loading="lazy"
      decoding="async"
    />
  );
}
