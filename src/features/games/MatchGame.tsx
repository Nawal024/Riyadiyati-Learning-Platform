import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { matchPairs, type MatchPair } from '../../data/activities/matchPairs';
import { fmt } from '../../lib/digits';
import { progressStore } from '../../lib/progress';
import { shuffle } from '../../lib/random';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import '../nafs/nafs.css';
import '../brain/brain.css';
import './games.css';

const ROUND_SIZE = 5;

export function MatchGame() {
  const [round, setRound] = useState(0);
  const [pairs, setPairs] = useState<MatchPair[]>([]);
  const [examples, setExamples] = useState<MatchPair[]>([]);
  const [activeLaw, setActiveLaw] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    const picked = shuffle(matchPairs).slice(0, ROUND_SIZE);
    setPairs(picked);
    setExamples(shuffle(picked));
    setMatched([]);
    setActiveLaw(null);
    setMistakes(0);
    setSeconds(0);
    setScore(null);
  }, [round]);

  useEffect(() => {
    if (score !== null) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [score, round]);

  function chooseExample(id: string) {
    if (!activeLaw || matched.includes(id)) return;
    if (id === activeLaw) {
      const next = [...matched, id];
      setMatched(next);
      setActiveLaw(null);
      if (next.length === ROUND_SIZE) {
        const s = Math.max(10, 100 - seconds - mistakes * 8);
        setScore(s);
        progressStore.setBest('match', s, Math.round(s / 5));
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong(id);
      setTimeout(() => setWrong(null), 450);
    }
  }

  return (
    <>
      <PageHead
        back={{ to: '/games', label: 'الألعاب' }}
        icon="magnet"
        title="طابقي القانون مع المثال"
        subtitle="اختاري قانونًا من العمود الأول، ثم المثال الذي يطبّقه من العمود الثاني."
      />
      <div className="row" style={{ marginBottom: 'var(--space-4)' }}>
        <span className="chip"><Icon3D name="stopwatch" size={22} />{fmt(seconds)} ث</span>
        <span className="chip chip-pink">أخطاء: {fmt(mistakes)}</span>
        <span className="chip chip-green">✓ {fmt(matched.length)} / {fmt(ROUND_SIZE)}</span>
      </div>

      {score !== null ? (
        <div className="card stack center" style={{ alignItems: 'center' }}>
          <Confetti count={40} />
          <Icon3D name="medal" size={110} />
          <h2>طابقتِ كل القوانين!</h2>
          <p className="game-score">{fmt(score)} نقطة</p>
          <button className="btn btn-primary btn-lg" onClick={() => setRound((r) => r + 1)}>جولة جديدة</button>
        </div>
      ) : (
        <div className="match-board">
          <div className="match-col">
            <h3>القانون</h3>
            {pairs.map((p) => (
              <motion.button
                key={p.id}
                layout
                className={`match-item law ${activeLaw === p.id ? 'active' : ''} ${matched.includes(p.id) ? 'done' : ''}`}
                onClick={() => !matched.includes(p.id) && setActiveLaw(p.id)}
                disabled={matched.includes(p.id)}
              >
                <MathText>{p.law}</MathText>
              </motion.button>
            ))}
          </div>
          <div className="match-col">
            <h3>المثال</h3>
            {examples.map((p) => (
              <motion.button
                key={p.id}
                layout
                className={`match-item example ${matched.includes(p.id) ? 'done' : ''} ${wrong === p.id ? 'shake' : ''}`}
                onClick={() => chooseExample(p.id)}
                disabled={matched.includes(p.id)}
                animate={wrong === p.id ? { x: [0, -8, 8, -4, 0] } : {}}
              >
                <MathText>{p.example}</MathText>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
