import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GRADES, LESSONS, getGrade } from '../../data';
import { fmt, pct } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { computeStats, gradeMastery, strengthsAndGaps } from '../../lib/stats';
import { MathText } from '../../components/MathText';
import { Icon3D, type IconName } from '../../components/Icon3D';
import hero from '../../assets/images/hero.webp';
import { ClimbMap } from './ClimbMap';
import './home.css';

const SECTIONS: { to: string; icon: IconName; title: string; desc: string; tone: string }[] = [
  { to: '/library', icon: 'books', title: 'مكتبة القوانين', desc: 'كل قانون مع شرح ومثال محلول', tone: 'tone-sky' },
  { to: '/nafs', icon: 'trophy', title: 'تحدي نافس', desc: 'أسئلة بنمط نافس مع تشخيص للخطأ', tone: 'tone-pink' },
  { to: '/brain', icon: 'brain', title: 'اختبري ذكاءك', desc: 'ألغاز، اكتشفي الخطأ، وتحدي الدقيقة', tone: 'tone-mix' },
  { to: '/games', icon: 'gamepad', title: 'ألعاب الرياضيات', desc: 'طابقي، تسابقي، ودوّري العجلة', tone: 'tone-sky' },
  { to: '/achievements', icon: 'medal-star', title: 'إنجازاتي', desc: 'شاراتك وتقريرك وبطاقة الإنجاز', tone: 'tone-pink' },
];

export function Home() {
  const progress = useProgress()!;
  const grade = getGrade(progress.grade)!;
  const stats = computeStats(progress);
  const { gaps } = strengthsAndGaps(progress);
  const suggestion = gaps.map((id) => LESSONS[id]).find((r) => r.grade.id === grade.id);

  return (
    <div className="stack" style={{ gap: 'var(--space-6)' }}>
      <section className="home-hero">
        <img src={hero} alt="" className="home-hero-img" aria-hidden="true" />
        <div className="home-hero-text">
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            أهلًا يا {progress.name}
          </motion.h1>
          <p>كل وحدة تتقنينها خطوة أقرب للقمة.</p>
          <div className="grade-switch" role="group" aria-label="اختيار الصف">
            {GRADES.map((g) => (
              <button
                key={g.id}
                className={g.id === grade.id ? 'active' : ''}
                onClick={() => progressStore.setGrade(g.id)}
                aria-pressed={g.id === grade.id}
              >
                {g.title}
              </button>
            ))}
          </div>
        </div>
        <div className="home-stats">
          <div><Icon3D name="mountain" size={34} /><strong>{pct(gradeMastery(progress, grade.id))}</strong><span>إتقان الصف</span></div>
          <div><Icon3D name="target" size={34} /><strong>{fmt(stats.answered)}</strong><span>سؤال</span></div>
          <div><Icon3D name="gem" size={34} /><strong>{fmt(progress.points)}</strong><span>نقطة</span></div>
        </div>
      </section>

      {suggestion && (
        <Link to={`/nafs/play?lesson=${suggestion.lesson.id}`} className="suggestion">
          <Icon3D name="target" size={52} />
          <span>
            <strong>اقتراح اليوم:</strong> راجعي «<MathText>{suggestion.lesson.title}</MathText>» وحاولي من جديد
          </span>
          <span aria-hidden="true">←</span>
        </Link>
      )}

      <div className="home-grid">
        <section aria-labelledby="map-title" className="card map-card">
          <div className="map-head">
            <h2 id="map-title">طريقك إلى القمة</h2>
            <span className="chip chip-pink">{grade.title}</span>
          </div>
          <p className="muted small">اضغطي على أي محطة لتفتحي دروسها.</p>
          <ClimbMap grade={grade} progress={progress} />
        </section>

        <section aria-label="أقسام المنصة" className="home-sections">
          {SECTIONS.map((s, i) => (
            <motion.div
              key={s.to}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
            >
              <Link to={s.to} className={`section-card ${s.tone}`}>
                <Icon3D name={s.icon} size={68} />
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </Link>
            </motion.div>
          ))}
        </section>
      </div>
    </div>
  );
}
