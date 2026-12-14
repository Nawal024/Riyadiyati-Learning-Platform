/**
 * أيقونات ثلاثية الأبعاد بصيغة WebP مع خلفية شفافة.
 * لإضافة أيقونة جديدة، ضع الملف داخل `src/assets/icons` وأضف اسمه إلى `ICON_NAMES`.
 */
const files = import.meta.glob<string>('../assets/icons/*.webp', { eager: true, import: 'default' });

export const ICON_NAMES = [
  'books', 'trophy', 'brain', 'gamepad', 'medal-star', 'hand', 'stopwatch', 'magnifier',
  'puzzle', 'magnet', 'rocket', 'ferris', 'ghost', 'target', 'camera', 'pencil',
  'footprints', 'medal', 'price-tag', 'bulb', 'lightning', 'mountain', 'star', 'cylinder',
  'gem', 'algebra-tiles', 'flame', 'lock', 'triangles', 'refresh', 'clipboard', 'party',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

function src(name: IconName): string {
  return files[`../assets/icons/${name}.webp`];
}

interface Props {
  name: IconName;
  size?: number;
  className?: string;
  /** النص البديل لقارئات الشاشة؛ يستخدم فارغًا للأيقونات الزخرفية */
  alt?: string;
}

export function Icon3D({ name, size = 48, className, alt = '' }: Props) {
  return (
    <img
      src={src(name)}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={['icon3d', className].filter(Boolean).join(' ')}
      draggable={false}
      loading="lazy"
      decoding="async"
    />
  );
}
