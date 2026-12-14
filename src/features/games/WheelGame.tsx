import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getGrade } from '../../data';
import type { Law } from '../../data/types';
import { fmt } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { pick, shuffle } from '../../lib/random';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import '../nafs/nafs.css';
import '../brain/brain.css';
import './games.css';

const SPINS = 5;
const SEGMENTS = 8;
const COLORS = ['#7dd3fc', '#ffc6de', '#38bdf8', '#ff9cc6', '#b5e6fd', '#ff6fab', '#0ea5e9', '#ffe3ef'];

interface WheelQ {
  law: Law & { lesson: string };
  options: string[];
}

/** قوانين العجلة مأخوذة من محتوى الصف الحالي */
function useLawPool(gradeId: string) {
  return useMemo(() => {
    const grade = getGrade(gradeId)!;
    return grade.units.flatMap((u) =>
      u.lessons.flatMap((l) =>
        l.laws.filter((law) => law.formula.includes('=')).map((law) => ({ ...law, lesson: l.title })),
      ),
    );
  }, [gradeId]);
}

export function WheelGame() {
  const progress = useProgress()!;
  const pool = useLawPool(progress.grade);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [question, setQuestion] = useState<WheelQ | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [spinCount, setSpinCount] = useState(0);
  const [score, setScore] = useState(0);
  const finished = spinCount >= SPINS && !question;

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setPicked(null);
    setQuestion(null);
    setRotation((r) => r + 1440 + Math.floor(Math.random() * 360));
    setTimeout(() => {
      const law = pick(pool);
      const others = shuffle(pool.filter((l) => l.formula !== law.formula)).slice(0, 3).map((l) => l.formula);
      setQuestion({ law, options: shuffle([law.formula, ...others]) });
      setSpinning(false);
      setSpinCount((c) => c + 1);
    }, 2600);
  }

  function choose(formula: string) {
    if (!question || picked) return;
    setPicked(formula);
    if (formula === question.law.formula) setScore((s) => s + 1);
  }

  function nextOrFinish() {
    const done = spinCount >= SPINS;
    setQuestion(null);
    setPicked(null);
    if (done) progressStore.setBest('wheel', score, score * 5);
  }

  function restart() {
    setSpinCount(0);
    setScore(0);
    setQuestion(null);
    setPicked(null);
  }

  return (
    <>
      <PageHead
        back={{ to: '/games', label: 'الألعاب' }}
        icon="ferris"
        title="عجلة القوانين"
        subtitle="دوّري العجلة، وبيطلع لك اسم قانون. اختاري صيغته الصحيحة!"
      />
      <div className="row" style={{ marginBottom: 'var(--space-4)' }}>
        <span className="chip">الدورة {fmt(Math.min(spinCount, SPINS))} / {fmt(SPINS)}</span>
        <span className="chip chip-green">✓ {fmt(score)}</span>
      </div>

      <div className="wheel-layout">
        <div className="wheel-wrap">
          <span className="wheel-pointer" aria-hidden="true">▼</span>
          <motion.svg
            viewBox="-100 -100 200 200"
            className="wheel"
            animate={{ rotate: rotation }}
            transition={{ duration: 2.5, ease: [0.15, 0.6, 0.2, 1] }}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="wheel-gloss" cx="35%" cy="25%" r="80%">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
                <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.08" />
                <stop offset="1" stopColor="#0b2540" stopOpacity="0.12" />
              </radialGradient>
            </defs>
            <circle r="99" fill="#ffffff" />
            {Array.from({ length: SEGMENTS }, (_, i) => {
              const a0 = (i / SEGMENTS) * Math.PI * 2;
              const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
              const mid = (a0 + a1) / 2;
              return (
                <g key={i}>
                  <path
                    d={`M0 0 L${Math.cos(a0) * 96} ${Math.sin(a0) * 96} A96 96 0 0 1 ${Math.cos(a1) * 96} ${Math.sin(a1) * 96} Z`}
                    fill={COLORS[i]}
                    stroke="#fff"
                    strokeWidth="2"
                  />
                  <text x={Math.cos(mid) * 64} y={Math.sin(mid) * 64 + 7} textAnchor="middle" fontSize="21" fontWeight="800" fill="#0b2540">
                    {['∑', '√', 'π', '%', '÷', '×', '∞', '≠'][i]}
                  </text>
                </g>
              );
            })}
            <circle r="96" fill="url(#wheel-gloss)" />
            <circle r="97" fill="none" stroke="#ffffff" strokeWidth="4" />
            <circle r="20" fill="#fff" stroke="#ff4f9a" strokeWidth="5" />
            <circle r="8" fill="#ff4f9a" />
          </motion.svg>
          {!question && !finished && (
            <button className="btn btn-primary btn-lg" onClick={spin} disabled={spinning}>
              {spinning ? 'تدور…' : 'دوّري العجلة'}
            </button>
          )}
        </div>

        <div className="wheel-panel">
          {question && (
            <motion.div className="card stack" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              {picked === question.law.formula && <Confetti />}
              <span className="chip chip-pink" style={{ width: 'fit-content' }}>من درس: <MathText>{question.law.lesson}</MathText></span>
              <h2 className="section-title">ما صيغة: «{question.law.title}»؟</h2>
              <div className="stack" style={{ gap: 'var(--space-2)' }}>
                {question.options.map((f) => {
                  const state = picked ? (f === question.law.formula ? 'correct' : f === picked ? 'wrong' : '') : '';
                  return (
                    <button key={f} className={`option ${state}`} onClick={() => choose(f)} disabled={!!picked}>
                      <MathText className="option-text">{f}</MathText>
                    </button>
                  );
                })}
              </div>
              {picked && (
                <button className="btn btn-sky" onClick={nextOrFinish}>
                  {spinCount >= SPINS ? 'أظهري النتيجة' : 'دورة جديدة ←'}
                </button>
              )}
            </motion.div>
          )}
          {finished && (
            <div className="card stack center" style={{ alignItems: 'center' }}>
              <Icon3D name="ferris" size={110} />
              <h2>عرفتِ {fmt(score)} من {fmt(SPINS)} قوانين!</h2>
              <button className="btn btn-primary btn-lg" onClick={restart}>جولة جديدة</button>
            </div>
          )}
          {!question && !finished && (
            <div className="note">كل دورة تعطيك قانونًا من قوانين صفّك. {fmt(SPINS)} دورات في الجولة.</div>
          )}
        </div>
      </div>
    </>
  );
}
