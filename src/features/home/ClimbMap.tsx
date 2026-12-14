import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Grade } from '../../data/types';
import { pct } from '../../lib/digits';
import type { Progress } from '../../lib/progress';
import { MASTERY_THRESHOLD, unitMastery } from '../../lib/stats';
import { Icon3D } from '../../components/Icon3D';
import { UnitBadge } from '../../components/UnitBadge';
import hero from '../../assets/images/hero.webp';

/**
 * خريطة «نحو القمة»: كل وحدة محطة على مسار التقدم.
 * يبدأ المسار من أسفل الخريطة وينتهي عند علم القمة.
 */
const STEP = 116; // المسافة الرأسية بين محطتين (px)
const BOTTOM_PAD = 110;
const IMG_RATIO = 756 / 1344; // نسبة ارتفاع صورة الجبل إلى عرضها
const FLAG = { x: 0.505, y: 0.45 }; // إحداثيات قاعدة العلم نسبةً إلى أبعاد الصورة

export function ClimbMap({ grade, progress }: { grade: Grade; progress: Progress }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const units = grade.units;
  const imgH = width * IMG_RATIO;
  const firstY = imgH * 0.92; // موضع المحطة الأولى أسفل صورة المشهد مباشرة
  const height = firstY + (units.length - 1) * STEP + BOTTOM_PAD;
  const amplitude = Math.min(width * 0.22, 150);

  // ترتيب المحطات من الأسفل إلى الأعلى
  const points = units.map((_, i) => ({
    x: width / 2 + Math.sin(i * 1.15) * amplitude,
    y: height - BOTTOM_PAD + 10 - i * STEP,
  }));
  const summit = { x: width * FLAG.x, y: imgH * FLAG.y };
  const path = [...points, summit]
    .map((p, i, arr) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = arr[i - 1];
      const midY = (prev.y + p.y) / 2;
      return `C ${prev.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y}`;
    })
    .join(' ');

  const masteries = units.map((u) => unitMastery(progress, u.id));
  const reached = masteries.filter((m) => (m ?? 0) >= MASTERY_THRESHOLD).length;

  return (
    <div className="climb" ref={ref} style={{ height }}>
      <img src={hero} alt="" className="climb-img" style={{ height: imgH }} aria-hidden="true" />

      <svg className="climb-path" width={width} height={height} aria-hidden="true">
        <path d={path} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="10" strokeLinecap="round" />
        <path d={path} fill="none" stroke="#ff6fab" strokeWidth="4" strokeDasharray="1 11" strokeLinecap="round" />
      </svg>

      <div className="summit" style={{ top: summit.y - imgH * 0.26, left: summit.x }}>
        <span className="summit-label">القمة • {pct((reached / units.length) * 100)}</span>
      </div>

      {units.map((unit, i) => {
        const m = masteries[i];
        const done = (m ?? 0) >= MASTERY_THRESHOLD;
        return (
          // يحدد الغلاف الخارجي الموضع، ويتولى المكون الداخلي حركة التحويل
          <div key={unit.id} className="station-wrap" style={{ top: points[i].y, left: points[i].x }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * i, type: 'spring', stiffness: 220, damping: 18 }}
            >
              <Link to={`/library/${grade.id}/${unit.id}`} className={`station ${done ? 'done' : ''}`}>
                <span
                  className="station-dot"
                  style={{
                    background: `conic-gradient(var(--pink-500) ${(m ?? 0) * 3.6}deg, rgba(255,255,255,0.9) 0deg)`,
                  }}
                >
                  {done ? <Icon3D name="star" size={50} /> : <UnitBadge n={i + 1} tone={i % 2 ? 'pink' : 'sky'} size={50} />}
                </span>
                <span className="station-label">
                  <strong>{unit.title}</strong>
                  <small>{m === null ? 'لم تبدئي بعد' : `إتقان ${pct(m)}`}</small>
                </span>
              </Link>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
