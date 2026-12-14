import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fmt } from '../../lib/digits';
import { mentalQuestion, signed, type MentalQuestion } from '../../lib/minuteGenerator';
import { progressStore, useProgress } from '../../lib/progress';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import './brain.css';

const DURATION = 60;

export function MinuteChallenge() {
  const progress = useProgress()!;
  const [phase, setPhase] = useState<'ready' | 'play' | 'end'>('ready');
  const [left, setLeft] = useState(DURATION);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [q, setQ] = useState<MentalQuestion>(() => mentalQuestion(progress.grade));
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const [record, setRecord] = useState(false);

  useEffect(() => {
    if (phase !== 'play') return;
    if (left <= 0) {
      setRecord(score > progressStore.get()!.best.minute);
      progressStore.setBest('minute', score, score);
      setPhase('end');
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, score]);

  function start() {
    setScore(0);
    setStreak(0);
    setLeft(DURATION);
    setQ(mentalQuestion(progress.grade));
    setPhase('play');
  }

  function answer(value: number) {
    const ok = value === q.answer;
    setFlash(ok ? 'ok' : 'no');
    setTimeout(() => setFlash(null), 250);
    if (ok) {
      setScore((s) => s + 1 + (streak >= 4 ? 1 : 0));
      setStreak((s) => s + 1);
    } else setStreak(0);
    setQ(mentalQuestion(progress.grade));
  }

  return (
    <>
      <PageHead back={{ to: '/brain', label: 'اختبري ذكاءك' }} icon="stopwatch" title="تحدي الدقيقة" subtitle={`أجيبي عن أكبر عدد من العمليات في ${fmt(DURATION)} ثانية. ${fmt(5)} إجابات متتالية صحيحة تعطيك نقطة إضافية!`} />
      <div className="minute card">
        {phase === 'ready' && (
          <div className="stack center" style={{ alignItems: 'center' }}>
            <Icon3D name="lightning" size={110} />
            <p className="muted">أفضل نتيجة لك: {fmt(progress.best.minute)}</p>
            <button className="btn btn-primary btn-lg" onClick={start}>ابدئي!</button>
          </div>
        )}

        {phase === 'play' && (
          <div className="stack" style={{ alignItems: 'center' }}>
            <div className="minute-top">
              <span className={`timer ${left <= 10 ? 'hurry' : ''}`}><Icon3D name="stopwatch" size={34} />{fmt(left)}</span>
              <span className="chip chip-pink">النقاط: {fmt(score)}</span>
              {streak >= 3 && <span className="chip chip-pink"><Icon3D name="flame" size={22} />{fmt(streak)}</span>}
            </div>
            <div className="bar" style={{ width: '100%' }}>
              <span style={{ width: `${(left / DURATION) * 100}%` }} />
            </div>
            <motion.div
              key={q.text + score}
              className={`minute-q ${flash ?? ''}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <MathText>{`${q.text} = ؟`}</MathText>
            </motion.div>
            <div className="minute-options">
              {q.options.map((o) => (
                <button key={o} className="minute-option" onClick={() => answer(o)}>
                  {fmt(signed(o))}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'end' && (
          <div className="stack center" style={{ alignItems: 'center' }}>
            {record && <Confetti count={40} />}
            <Icon3D name={record ? 'trophy' : 'target'} size={110} />
            <h2>{record ? 'رقم قياسي جديد!' : 'انتهى الوقت!'}</h2>
            <p className="minute-score">{fmt(score)} نقطة</p>
            <button className="btn btn-primary btn-lg" onClick={start}>مرة ثانية</button>
          </div>
        )}
      </div>
    </>
  );
}
