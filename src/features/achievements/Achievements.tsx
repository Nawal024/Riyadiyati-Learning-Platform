import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BADGES } from '../../data/badges';
import { GRADES, LESSONS } from '../../data';
import { MISCONCEPTIONS } from '../../data/misconceptions';
import { fmt, pct } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { computeStats, earnedBadges, gradeMastery, strengthsAndGaps, topMisconceptions } from '../../lib/stats';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';
import { PageHead } from '../../components/PageHead';
import { ProgressRing } from '../../components/ProgressRing';
import './achievements.css';

export function Achievements() {
  const progress = useProgress()!;
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const stats = computeStats(progress);
  const earned = new Set(earnedBadges(progress).map((b) => b.id));
  const { strengths, gaps } = strengthsAndGaps(progress);
  const misconceptions = topMisconceptions(progress);

  return (
    <>
      <PageHead
        icon="medal-star"
        title="إنجازاتي"
        subtitle={`سجل إنجاز ${progress.name} — كل شيء محفوظ على هذا الجهاز.`}
        actions={<Link to="/card" className="btn btn-primary"><Icon3D name="camera" size={30} />بطاقة الإنجاز</Link>}
      />

      <section className="ach-stats">
        <div className="card stat"><Icon3D name="target" size={44} /><strong>{fmt(stats.answered)}</strong><span>سؤال أجبتِ عنه</span></div>
        <div className="card stat"><Icon3D name="star" size={44} /><strong>{fmt(stats.correct)}</strong><span>إجابة صحيحة</span></div>
        <div className="card stat"><Icon3D name="lightning" size={44} /><strong>{pct(stats.accuracy)}</strong><span>نسبة الدقة</span></div>
        <div className="card stat"><Icon3D name="gem" size={44} /><strong>{fmt(progress.points)}</strong><span>نقطة</span></div>
      </section>

      <section className="card stack" style={{ marginTop: 'var(--space-4)' }}>
        <h2 className="section-title"><Icon3D name="mountain" size={36} />نسبة الإتقان</h2>
        <div className="rings">
          {GRADES.map((g) => (
            <div key={g.id} className="ring-item">
              <ProgressRing value={gradeMastery(progress, g.id)} size={104} />
              <span>{g.title}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="stack" style={{ marginTop: 'var(--space-5)' }}>
        <h2 className="section-title"><Icon3D name="medal" size={36} />شاراتي ({fmt(earned.size)} / {fmt(BADGES.length)})</h2>
        <div className="badges">
          {BADGES.map((b, i) => {
            const has = earned.has(b.id);
            return (
              <motion.div
                key={b.id}
                className={`badge ${has ? 'earned' : ''}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
              >
                <Icon3D name={has ? b.icon : 'lock'} size={64} className="badge-icon" />
                <strong>{b.title}</strong>
                <small>{has ? 'حصلتِ عليها!' : fmt(b.hint)}</small>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="report" style={{ marginTop: 'var(--space-5)' }}>
        <div className="card stack">
          <h2 className="section-title"><Icon3D name="star" size={36} />نقاط القوة</h2>
          {strengths.length ? (
            <div className="row">
              {strengths.map((id) => <span key={id} className="chip chip-green"><MathText>{LESSONS[id].lesson.title}</MathText></span>)}
            </div>
          ) : (
            <p className="muted">أتقني درسًا ({pct(80)} فأكثر) ليظهر هنا.</p>
          )}
        </div>
        <div className="card stack">
          <h2 className="section-title"><Icon3D name="target" size={36} />مهارات تحتاج مراجعة</h2>
          {gaps.length ? (
            gaps.slice(0, 6).map((id) => {
              const { grade, unit, lesson } = LESSONS[id];
              return (
                <div key={id} className="gap-row">
                  <MathText>{lesson.title}</MathText>
                  <div className="row" style={{ gap: 6 }}>
                    <Link className="chip" to={`/library/${grade.id}/${unit.id}/${id}`}>راجعي</Link>
                    <Link className="chip chip-pink" to={`/nafs/play?lesson=${id}`}>تدربي</Link>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="muted">ما فيه مهارات ضعيفة حاليًا</p>
          )}
        </div>
        <div className="card stack">
          <h2 className="section-title"><Icon3D name="magnifier" size={36} />أكثر أخطائي تكرارًا</h2>
          {misconceptions.length ? (
            misconceptions.map(({ id, count }) => (
              <div key={id} className="note note-pink">
                <strong>{MISCONCEPTIONS[id]?.title}</strong> <span className="chip chip-pink">×{fmt(count)}</span>
                <MathText as="p" className="small">{MISCONCEPTIONS[id]?.fix ?? ''}</MathText>
              </div>
            ))
          ) : (
            <p className="muted">ابدئي تحدي نافس ليظهر تشخيص أخطائك هنا.</p>
          )}
        </div>
      </section>

      <section className="danger-zone">
        {!confirmReset ? (
          <button className="btn btn-ghost small" onClick={() => setConfirmReset(true)}>تغيير الاسم أو البدء من جديد</button>
        ) : (
          <div className="note note-pink stack">
            <strong>متأكدة؟ سيُحذف كل تقدمك ونقاطك من هذا الجهاز.</strong>
            <div className="row">
              <button className="btn btn-primary" onClick={() => { progressStore.reset(); navigate('/'); }}>نعم، ابدئي من جديد</button>
              <button className="btn btn-soft" onClick={() => setConfirmReset(false)}>إلغاء</button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
