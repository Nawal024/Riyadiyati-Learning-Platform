import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { puzzles } from '../../data/activities/puzzles';
import { fmt } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { shuffle } from '../../lib/random';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import '../nafs/nafs.css';
import './brain.css';

export function Puzzles() {
  const progress = useProgress()!;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const puzzle = puzzles[index % puzzles.length];
  const order = useMemo(() => shuffle([0, 1, 2, 3]), [puzzle.id]);

  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === 0) progressStore.solve('puzzlesSolved', puzzle.id, 20);
  }

  return (
    <>
      <PageHead back={{ to: '/brain', label: 'اختبري ذكاءك' }} icon="puzzle" title="ألغاز رياضية" subtitle="فكري بهدوء… الحل دائمًا أبسط مما يبدو." />
      <motion.div key={puzzle.id} className="card stack" initial={{ opacity: 0, rotateX: 20 }} animate={{ opacity: 1, rotateX: 0 }}>
        {picked === 0 && <Confetti />}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip">لغز {fmt((index % puzzles.length) + 1)} من {fmt(puzzles.length)}</span>
          {progress.puzzlesSolved.includes(puzzle.id) && <span className="chip chip-green">✓ محلول</span>}
        </div>
        <div className="puzzle-emoji"><Icon3D name="brain" size={96} /></div>
        <MathText as="div" className="q-prompt center">{puzzle.prompt}</MathText>
        <div className="minute-options">
          {order.map((i) => (
            <button
              key={i}
              className={`minute-option ${picked !== null && i === 0 ? 'ok' : ''} ${picked === i && i !== 0 ? 'no' : ''}`}
              onClick={() => pick(i)}
              disabled={picked !== null}
            >
              <MathText>{puzzle.options[i]}</MathText>
            </button>
          ))}
        </div>
        {picked !== null && (
          <motion.div className={`note ${picked === 0 ? 'note-green' : 'note-pink'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <strong className="note-title">
              <Icon3D name={picked === 0 ? 'star' : 'bulb'} size={26} />
              {picked === 0 ? 'عبقرية! ' : 'قريبة! '}
            </strong>
            <MathText>{puzzle.explanation}</MathText>
          </motion.div>
        )}
        {picked !== null && (
          <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => { setPicked(null); setIndex((i) => i + 1); }}>
            اللغز التالي ←
          </button>
        )}
      </motion.div>
    </>
  );
}
