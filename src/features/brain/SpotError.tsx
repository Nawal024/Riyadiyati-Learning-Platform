import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { spotErrors } from '../../data/activities/spotError';
import { fmt } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { MathText } from '../../components/MathText';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { Confetti } from '../../components/Confetti';
import './brain.css';

export function SpotError() {
  const progress = useProgress()!;
  // أنشطة الصف الحالي أولًا، ثم بقية الأنشطة
  const items = useMemo(
    () => [...spotErrors].sort((a, b) => Number(b.grade === progress.grade) - Number(a.grade === progress.grade)),
    [progress.grade],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = items[index % items.length];
  const solved = picked === item.wrongIndex;

  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === item.wrongIndex) progressStore.solve('spotErrorsSolved', item.id, 15);
  }

  function next() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  return (
    <>
      <PageHead
        back={{ to: '/brain', label: 'اختبري ذكاءك' }}
        icon="magnifier"
        title="اكتشفي الخطأ"
        subtitle="طالبة حلّت هذه المسألة لكن في خطوة واحدة خطأ. اضغطي على السطر الخاطئ."
      />
      <motion.div key={item.id} className="card stack" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {solved && <Confetti />}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip">{fmt((index % items.length) + 1)} / {fmt(items.length)}</span>
          {progress.spotErrorsSolved.includes(item.id) && <span className="chip chip-green">✓ محلولة</span>}
        </div>
        <MathText as="div" className="spot-problem">{item.problem}</MathText>
        <div className="notebook">
          {item.steps.map((step, i) => {
            let state = '';
            if (picked !== null && i === item.wrongIndex) state = 'is-error';
            else if (picked === i) state = 'is-miss';
            return (
              <button key={i} className={`notebook-line ${state}`} onClick={() => pick(i)} disabled={picked !== null}>
                <span className="line-no">{fmt(i + 1)}</span>
                <MathText>{step}</MathText>
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <motion.div className={`note ${solved ? 'note-green' : 'note-pink'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <strong className="note-title">
              <Icon3D name={solved ? 'party' : 'magnifier'} size={26} />
              {solved ? 'عين الصقر! هذا هو الخطأ. ' : `الخطأ في السطر ${fmt(item.wrongIndex + 1)}. `}
            </strong>
            <MathText>{item.explanation}</MathText>
          </motion.div>
        )}
        {picked !== null && (
          <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={next}>التالي ←</button>
        )}
      </motion.div>
    </>
  );
}
