import { motion } from 'framer-motion';
import { useMemo } from 'react';

const COLORS = ['#38bdf8', '#7dd3fc', '#ff4f9a', '#ff9cc6', '#f6b93b'];

/** تأثير احتفالي عند الإجابة الصحيحة أو تحقيق إنجاز */
export function Confetti({ count = 26 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 340,
        y: -(Math.random() * 200 + 80),
        rotate: Math.random() * 540,
        color: COLORS[i % COLORS.length],
        size: Math.random() * 6 + 6,
        round: Math.random() < 0.4,
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 260], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
          }}
        />
      ))}
    </div>
  );
}
