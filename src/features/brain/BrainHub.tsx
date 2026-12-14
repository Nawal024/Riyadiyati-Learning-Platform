import { Link } from 'react-router-dom';
import { spotErrors } from '../../data/activities/spotError';
import { puzzles } from '../../data/activities/puzzles';
import { fmt } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { PageHead } from '../../components/PageHead';
import { Icon3D, type IconName } from '../../components/Icon3D';
import './brain.css';

export function BrainHub() {
  const p = useProgress()!;
  const items: { to: string; icon: IconName; title: string; desc: string; tone: string }[] = [
    { to: '/brain/minute', icon: 'stopwatch', title: 'تحدي الدقيقة', desc: `حساب ذهني سريع • أفضل نتيجة: ${fmt(p.best.minute)}`, tone: 'tone-pink' },
    { to: '/brain/spot', icon: 'magnifier', title: 'اكتشفي الخطأ', desc: `حلول فيها خطوة غلط • ${fmt(p.spotErrorsSolved.length)} / ${fmt(spotErrors.length)}`, tone: 'tone-sky' },
    { to: '/brain/puzzles', icon: 'puzzle', title: 'ألغاز رياضية', desc: `تحتاج تفكير وتحليل • ${fmt(p.puzzlesSolved.length)} / ${fmt(puzzles.length)}`, tone: 'tone-mix' },
  ];
  return (
    <>
      <PageHead icon="brain" title="اختبري ذكاءك" subtitle="تحديات قصيرة تقوّي التفكير والسرعة والدقة." />
      <div className="grid-cards">
        {items.map((it) => (
          <Link key={it.to} to={it.to} className={`section-card ${it.tone}`}>
            <Icon3D name={it.icon} size={68} />
            <h3>{it.title}</h3>
            <p>{it.desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
