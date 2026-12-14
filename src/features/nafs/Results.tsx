import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MISCONCEPTIONS } from '../../data/misconceptions';
import type { Question } from '../../data/types';
import { clock, fmt } from '../../lib/digits';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';
import { ProgressRing } from '../../components/ProgressRing';
import { Confetti } from '../../components/Confetti';

export interface AnswerLog {
  question: Question;
  selected: number;
}

interface Props {
  log: AnswerLog[];
  points: number;
  showReview: boolean;
  seconds?: number;
  onRestart: () => void;
}

function message(score: number) {
  if (score >= 90) return 'مذهل! أنتِ على القمة';
  if (score >= 70) return 'أداء قوي! باقي لك خطوات قليلة للقمة';
  if (score >= 50) return 'بداية جميلة، والمراجعة بتوصلك أبعد';
  return 'كل بطلة بدأت من هنا. راجعي التشخيص وحاولي مرة ثانية';
}

export function Results({ log, points, showReview, seconds, onRestart }: Props) {
  // تُحتسب المحاولة الأولى فقط لكل سؤال
  const firstAttempts = new Map<string, AnswerLog>();
  for (const entry of log) if (!firstAttempts.has(entry.question.id)) firstAttempts.set(entry.question.id, entry);
  const attempts = [...firstAttempts.values()];
  const correct = attempts.filter((a) => a.selected === 0).length;
  const score = attempts.length ? (correct / attempts.length) * 100 : 0;

  const misCount: Record<string, number> = {};
  for (const a of attempts) {
    const id = a.question.options[a.selected]?.misconception;
    if (a.selected !== 0 && id) misCount[id] = (misCount[id] ?? 0) + 1;
  }
  const misList = Object.entries(misCount).sort((a, b) => b[1] - a[1]);

  return (
    <div className="stack results">
      {score >= 70 && <Confetti count={40} />}
      <motion.section
        className="card results-hero"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <ProgressRing value={score} size={130} stroke={12} label="الدقة" />
        <div className="stack" style={{ gap: 'var(--space-2)' }}>
          <h2>{message(score)}</h2>
          <p className="muted">
            {fmt(correct)} إجابات صحيحة من {fmt(attempts.length)} من المحاولة الأولى
            {seconds !== undefined && (
              <>
                {' • الوقت '}
                <bdi dir="ltr">{clock(seconds)}</bdi>
              </>
            )}
          </p>
          <span className="chip chip-pink" style={{ width: 'fit-content' }}><Icon3D name="gem" size={22} />+{fmt(points)} نقطة</span>
        </div>
      </motion.section>

      {misList.length > 0 && (
        <section className="card stack">
          <h3 className="section-title"><Icon3D name="magnifier" size={36} />المفاهيم التي تحتاج مراجعة</h3>
          {misList.map(([id, count]) => (
            <div key={id} className="note note-pink">
              <strong>{MISCONCEPTIONS[id]?.title}</strong> {count > 1 && <span className="chip chip-pink">×{fmt(count)}</span>}
              <MathText as="p">{MISCONCEPTIONS[id]?.fix ?? ''}</MathText>
            </div>
          ))}
        </section>
      )}

      {showReview && (
        <section className="card stack">
          <h3 className="section-title"><Icon3D name="clipboard" size={36} />مراجعة الإجابات</h3>
          {attempts.map(({ question, selected }, i) => (
            <div key={question.id} className={`review-item ${selected === 0 ? 'ok' : 'bad'}`}>
              <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                <span className="review-num">{fmt(i + 1)}</span>
                <MathText as="div">{question.prompt}</MathText>
              </div>
              <p className="small">
                إجابتك: <MathText>{question.options[selected]?.text ?? '—'}</MathText>
                {selected !== 0 && (
                  <>
                    {'   •   '}الصحيحة: <MathText>{question.options[0].text}</MathText>
                  </>
                )}
              </p>
              {selected !== 0 && <MathText as="p" className="small muted">{question.explanation}</MathText>}
            </div>
          ))}
        </section>
      )}

      <div className="row">
        <button className="btn btn-primary" onClick={onRestart}>تحدٍّ جديد</button>
        <Link to="/achievements" className="btn btn-soft">إنجازاتي وبطاقتي</Link>
        <Link to="/nafs" className="btn btn-ghost">رجوع لتحدي نافس</Link>
      </div>
    </div>
  );
}
