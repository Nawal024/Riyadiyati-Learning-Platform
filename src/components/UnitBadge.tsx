import { fmt } from '../lib/digits';

/** شارة رقم الوحدة بتصميم كروي لامع (CSS فقط) */
export function UnitBadge({ n, tone = 'sky', size = 52 }: { n: number; tone?: 'sky' | 'pink'; size?: number }) {
  return (
    <span className={`unit-badge tone-${tone}`} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {fmt(n)}
    </span>
  );
}
