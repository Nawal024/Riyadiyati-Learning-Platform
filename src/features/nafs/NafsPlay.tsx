import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { SITE } from '../../config/site';
import { getGrade, LESSONS } from '../../data';
import type { Question } from '../../data/types';
import { clock, fmt } from '../../lib/digits';
import { progressStore, useProgress } from '../../lib/progress';
import { Confetti } from '../../components/Confetti';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { MathText } from '../../components/MathText';
import { buildSession, MODE_INFO, readConfig } from './buildSession';
import { QuestionCard } from './QuestionCard';
import { Feedback } from './Feedback';
import { Results, type AnswerLog } from './Results';
import './nafs.css';

export function NafsPlay() {
  const progress = useProgress()!;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const config = useMemo(() => readConfig(params, progress.grade), [params, progress.grade]);
  const info = MODE_INFO[config.mode];

  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [log, setLog] = useState<AnswerLog[]>([]);
  const [retried, setRetried] = useState<Set<string>>(new Set());
  const [earned, setEarned] = useState(0);
  const [celebrate, setCelebrate] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);

  // تهيئة جلسة جديدة عند الدخول أو عند بدء تحدٍّ جديد
  useEffect(() => {
    setQueue(buildSession(config, progressStore.get()!));
    setIndex(0);
    setSelected(null);
    setLog([]);
    setRetried(new Set());
    setEarned(0);
    setSeconds(0);
    setDone(false);
  }, [config, round]);

  // مؤقت وضع الاختبار
  useEffect(() => {
    if (info.feedback || done) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [info.feedback, done]);

  const question = queue[index];
  const scopeTitle =
    (config.lessonId && LESSONS[config.lessonId]?.lesson.title) ||
    (config.unitId && Object.values(LESSONS).find((r) => r.unit.id === config.unitId)?.unit.title) ||
    getGrade(config.grade)?.title;

  function choose(optionIndex: number) {
    if (!question) return;
    if (!info.feedback) {
      // تسجيل الإجابة والانتقال مباشرة؛ لا تُعرض النتيجة في وضع الاختبار
      record(optionIndex);
      advance();
      return;
    }
    if (selected !== null) return;
    setSelected(optionIndex);
    record(optionIndex);
    if (optionIndex === 0) setCelebrate((c) => c + 1);
    else if (!retried.has(question.id)) {
      // إعادة السؤال الخاطئ مرة واحدة في نهاية الجلسة
      setRetried((r) => new Set(r).add(question.id));
      setQueue((q) => [...q, question]);
    }
  }

  function record(optionIndex: number) {
    const isCorrect = optionIndex === 0;
    const firstTime = !log.some((l) => l.question.id === question.id);
    const pts = isCorrect && firstTime ? SITE.points[question.level] : isCorrect ? 5 : 0;
    progressStore.recordAnswer(question.id, isCorrect, pts, question.options[optionIndex]?.misconception);
    setEarned((e) => e + pts);
    setLog((l) => [...l, { question, selected: optionIndex }]);
  }

  function advance() {
    setSelected(null);
    if (index + 1 >= queue.length) setDone(true);
    else setIndex((i) => i + 1);
  }

  if (!queue.length) {
    return (
      <div className="card center stack" style={{ alignItems: 'center', padding: 'var(--space-7)' }}>
        <Icon3D name="party" size={96} />
        <h2>{config.mode === 'retry' ? 'ما عندك أسئلة خاطئة! كل الأسئلة محلولة صح' : 'لا توجد أسئلة لهذا الاختيار بعد'}</h2>
        <button className="btn btn-primary" onClick={() => navigate('/nafs')}>رجوع</button>
      </div>
    );
  }

  if (done) {
    return (
      <>
        <PageHead title={`${info.title} — النتيجة`} subtitle={scopeTitle ? <MathText>{scopeTitle}</MathText> : undefined} />
        <Results
          log={log}
          points={earned}
          showReview={!info.feedback}
          seconds={info.feedback ? undefined : seconds}
          onRestart={() => setRound((r) => r + 1)}
        />
      </>
    );
  }

  return (
    <div className="play">
      {celebrate > 0 && <Confetti key={celebrate} />}
      <div className="play-top">
        <button className="btn btn-ghost" onClick={() => navigate('/nafs')} aria-label="إنهاء التحدي">✕</button>
        <div className="play-progress">
          <div className="row small" style={{ justifyContent: 'space-between' }}>
            <MathText>{`${info.title}${scopeTitle ? ` • ${scopeTitle}` : ''}`}</MathText>
            <span>
              {fmt(index + 1)} / {fmt(queue.length)}
              {!info.feedback && (
                <>
                  {' • '}
                  <bdi dir="ltr">{clock(seconds)}</bdi>
                </>
              )}
            </span>
          </div>
          <div className="bar"><span style={{ width: `${(index / queue.length) * 100}%` }} /></div>
        </div>
        <span className="points-pill"><Icon3D name="gem" size={24} />{fmt(earned)}</span>
      </div>

      <AnimatePresence mode="wait">
        <QuestionCard
          key={`${question.id}-${index}`}
          question={question}
          selected={selected}
          reveal={info.feedback && selected !== null}
          onSelect={choose}
        />
      </AnimatePresence>

      {info.feedback && selected !== null && (
        <Feedback
          question={question}
          selected={selected}
          willRetry={selected !== 0 && index < queue.length - 1}
          onNext={advance}
          isLast={index + 1 >= queue.length}
        />
      )}
    </div>
  );
}
