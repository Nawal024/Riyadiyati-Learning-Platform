import { useEffect, useState } from 'react';
import { fmt } from '../../lib/digits';
import { mentalQuestion, signed, type MentalQuestion } from '../../lib/minuteGenerator';
import { progressStore, useProgress } from '../../lib/progress';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import '../nafs/nafs.css';
import '../brain/brain.css';
import './games.css';

const GOAL = 12;
const GHOST_SECONDS = 50;

export function RaceGame() {
  const progress = useProgress()!;
  const [phase, setPhase] = useState<'ready' | 'play' | 'won' | 'lost'>('ready');
  const [correct, setCorrect] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [q, setQ] = useState<MentalQuestion>(() => mentalQuestion(progress.grade));

  useEffect(() => {
    if (phase !== 'play') return;
    if (elapsed >= GHOST_SECONDS) {
      progressStore.setBest('race', correct, correct * 2);
      setPhase('lost');
      return;
    }
    const t = setTimeout(() => setElapsed((e) => e + 0.25), 250);
    return () => clearTimeout(t);
  }, [phase, elapsed, correct]);

  function start() {
    setCorrect(0);
    setElapsed(0);
    setQ(mentalQuestion(progress.grade));
    setPhase('play');
  }

  function answer(v: number) {
    if (v === q.answer) {
      const next = correct + 1;
      setCorrect(next);
      if (next >= GOAL) {
        const bonus = Math.round(GHOST_SECONDS - elapsed);
        progressStore.setBest('race', next + bonus, next * 2 + bonus);
        setPhase('won');
        return;
      }
    } else {
      // يتقدم الشبح عند كل إجابة خاطئة
      setElapsed((e) => e + 2);
    }
    setQ(mentalQuestion(progress.grade));
  }

  const me = (correct / GOAL) * 100;
  const ghost = Math.min(100, (elapsed / GHOST_SECONDS) * 100);

  return (
    <>
      <PageHead
        back={{ to: '/games', label: 'الألعاب' }}
        icon="rocket"
        title="سباق العمليات"
        subtitle={`أجيبي ${fmt(GOAL)} إجابة صحيحة قبل أن يصل الشبح للقمة. الإجابة الخاطئة تسرّع الشبح!`}
      />
      <div className="card stack">
        <div className="track" aria-hidden="true">
          <div className="lane">
            <span className="runner" style={{ right: `calc(${me}% * 0.88 + 4px)` }}><Icon3D name="rocket" size={44} /></span>
          </div>
          <div className="lane ghost-lane">
            <span className="runner" style={{ right: `calc(${ghost}% * 0.88 + 4px)` }}><Icon3D name="ghost" size={44} /></span>
          </div>
          <span className="finish"><Icon3D name="mountain" size={44} /></span>
        </div>

        {phase === 'ready' && (
          <button className="btn btn-primary btn-lg" style={{ alignSelf: 'center' }} onClick={start}>انطلقي!</button>
        )}
        {phase === 'play' && (
          <div className="stack" style={{ alignItems: 'center' }}>
            <div className="minute-q"><MathText>{`${q.text} = ؟`}</MathText></div>
            <div className="minute-options">
              {q.options.map((o) => (
                <button key={o} className="minute-option" onClick={() => answer(o)}>{fmt(signed(o))}</button>
              ))}
            </div>
          </div>
        )}
        {(phase === 'won' || phase === 'lost') && (
          <div className="stack center" style={{ alignItems: 'center' }}>
            {phase === 'won' && <Confetti count={40} />}
            <Icon3D name={phase === 'won' ? 'trophy' : 'ghost'} size={110} />
            <h2>{phase === 'won' ? 'سبقتِ الشبح! وصلتِ القمة أولًا' : `الشبح وصل أول… جمعتِ ${fmt(correct)} إجابات`}</h2>
            <button className="btn btn-primary btn-lg" onClick={start}>سباق جديد</button>
          </div>
        )}
      </div>
    </>
  );
}
