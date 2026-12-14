import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '../../config/site';
import { GRADES, questionsFor } from '../../data';
import type { GradeId, Question } from '../../data/types';
import { fmt, pct } from '../../lib/digits';
import { tally, tallyBySide, type HandReading, type Votes } from '../../lib/handVote';
import { shuffle } from '../../lib/random';
import { MathText } from '../../components/MathText';
import { LogoMark } from '../../components/Logo';
import { Confetti } from '../../components/Confetti';
import { CameraVotes } from './CameraVotes';
import { ClassIntro } from './ClassIntro';
import { FingerIcon } from './FingerIcon';
import { TeamTag } from './TeamTag';
import { Icon3D } from '../../components/Icon3D';
import { MODES, POINTS, ROUND, SECONDS, TEAMS, type ClassMode } from './modes';
import '../nafs/nafs.css';
import './classroom.css';

type Phase = 'setup' | 'intro' | 'play' | 'final';
type TeamVotes = [Votes, Votes];

const empty = (): TeamVotes => [
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];

interface TeamResult {
  share: number; // نسبة الإجابات الصحيحة للفريق
  total: number;
  gained: number;
}

export function Classroom() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<ClassMode>('split');
  const [gradeId, setGradeId] = useState<GradeId>('g3');
  const [unitId, setUnitId] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3]);
  const [camera, setCamera] = useState<TeamVotes>(empty);
  const [manual, setManual] = useState<TeamVotes>(empty);
  const [left, setLeft] = useState(SECONDS);
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState([0, 0]);
  const [results, setResults] = useState<(TeamResult | null)[]>([null, null]);
  const history = useRef<TeamVotes[]>([]);

  const grade = GRADES.find((g) => g.id === gradeId)!;
  const question = questions[index];
  /** يحدد الفريق النشط حسب وضع اللعب */
  const turnTeam = index % 2;
  const activeTeams = mode === 'split' ? [0, 1] : [turnTeam];
  const votes: TeamVotes = [0, 1].map((t) => camera[t].map((v, i) => v + manual[t][i])) as TeamVotes;

  // الانتقال بين مراحل الجلسة
  function openIntro() {
    const pool = questionsFor({ grade: gradeId, unitId: unitId || undefined });
    setQuestions(shuffle(pool).slice(0, ROUND));
    resetVotes();
    setPhase('intro');
  }

  function startGame() {
    setScores([0, 0]);
    setIndex(0);
    prepareQuestion();
    setPhase('play');
  }

  function resetVotes() {
    setCamera(empty());
    setManual(empty());
    history.current = [];
  }

  function prepareQuestion() {
    setOrder(shuffle([0, 1, 2, 3]));
    resetVotes();
    setLeft(SECONDS);
    setRevealed(false);
    setResults([null, null]);
  }

  function next() {
    if (index + 1 >= questions.length) {
      setPhase('final');
      return;
    }
    setIndex((i) => i + 1);
    prepareQuestion();
  }

  // العد التنازلي والكشف التلقائي للإجابة
  useEffect(() => {
    if (phase !== 'play' || revealed) return;
    if (left <= 0) {
      reveal();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, revealed]);

  // معالجة قراءات الكاميرا
  /** توزيع قراءات اليدين على الفريقين، واعتماد قيمة مستقرة من آخر الإطارات لتقليل التذبذب */
  function onReadings(readings: HandReading[]) {
    if (revealed) return;
    const frame: TeamVotes =
      mode === 'split'
        ? tallyBySide(readings)
        : (() => {
            const all = tally(readings);
            const v = empty();
            v[phase === 'play' ? turnTeam : 0] = all;
            return v;
          })();
    history.current = [...history.current.slice(-14), frame];
    const smooth = empty();
    for (const t of [0, 1]) {
      for (let i = 0; i < 4; i++) {
        const values = history.current.map((h) => h[t][i]).sort((a, b) => a - b);
        smooth[t][i] = values[Math.floor(values.length * 0.6)] ?? 0;
      }
    }
    setCamera(smooth);
  }

  function bump(team: number, pos: number, delta: number) {
    setManual((m) => {
      const copy = m.map((v) => [...v]) as TeamVotes;
      copy[team][pos] = Math.max(0, copy[team][pos] + delta);
      return copy;
    });
  }

  // كشف الإجابة وحساب النقاط
  function reveal() {
    setRevealed(true);
    const correctPos = order.indexOf(0); // الخيار الصحيح في الموضع صفر في البيانات قبل خلط الترتيب
    const res: (TeamResult | null)[] = [null, null];
    for (const t of activeTeams) {
      const v = votes[t];
      const total = v.reduce((a, b) => a + b, 0);
      // يُشترط أغلبية صريحة؛ التعادل لا يُحتسب
      const majority = total > 0 && v.every((count, i) => i === correctPos || v[correctPos] > count);
      res[t] = { share: total ? (v[correctPos] / total) * 100 : 0, total, gained: majority ? POINTS.correct : 0 };
    }
    // نقاط إضافية للفريق الأعلى نسبة في وضع النصين
    if (mode === 'split' && res[0] && res[1] && res[0].total && res[1].total && res[0].share !== res[1].share) {
      res[res[0].share > res[1].share ? 0 : 1]!.gained += POINTS.bonus;
    }
    setResults(res);
    setScores((s) => s.map((v, i) => v + (res[i]?.gained ?? 0)));
  }

  // شاشة إعداد الجلسة
  if (phase === 'setup') {
    return (
      <div className="classroom setup">
        <header className="class-head">
          <LogoMark size={48} />
          <div>
            <h1>وضع الفصل</h1>
            <p>{SITE.name} • {SITE.teacher}</p>
          </div>
          <Link to="/teacher" className="btn btn-ghost">→ صفحة المعلمة</Link>
        </header>
        <div className="setup-card card stack">
          <p>
            تحدٍّ جماعي على السبورة: الطالبات يجاوبن برفع الأصابع أمام الكاميرا، فتشوف المعلمة خلال ثواني كم طالبة فاهمة وكم وحدة تحتاج شرح.
          </p>

          <h2 className="section-title">١. اختاري طريقة اللعب</h2>
          <div className="mode-pick">
            {(Object.keys(MODES) as ClassMode[]).map((m) => (
              <button key={m} className={`mode-option ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)} aria-pressed={mode === m}>
                <Icon3D name={MODES[m].icon} size={64} />
                <strong>{MODES[m].title}{m === 'split' && <span className="chip chip-pink">مقترح</span>}</strong>
                <span>{MODES[m].short}</span>
                <small>{MODES[m].best}</small>
              </button>
            ))}
          </div>

          <h2 className="section-title">٢. اختاري الأسئلة</h2>
          <div className="seg">
            {GRADES.map((g) => (
              <button key={g.id} className={g.id === gradeId ? 'active' : ''} onClick={() => { setGradeId(g.id); setUnitId(''); }}>
                {g.title}
              </button>
            ))}
          </div>
          <select className="input" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">كل الوحدات</option>
            {grade.units.map((u) => <option key={u.id} value={u.id}>{u.icon} {u.title}</option>)}
          </select>
          <button className="btn btn-primary btn-lg" onClick={openIntro}>التالي: طريقة اللعب ←</button>
        </div>
      </div>
    );
  }

  // شاشة النتائج النهائية
  if (phase === 'final') {
    const winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
    return (
      <div className="classroom final">
        <Confetti count={60} />
        <Icon3D name="trophy" size={150} className="final-trophy" />
        <h1>{winner === null ? 'تعادل! الفريقان أبطال' : `الفوز لـ ${TEAMS[winner].name}`}</h1>
        <Scoreboard scores={scores} highlight={[]} />
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={openIntro}>جولة جديدة</button>
          <button className="btn btn-soft btn-lg" onClick={() => setPhase('setup')}>تغيير الإعدادات</button>
        </div>
      </div>
    );
  }

  // شاشة شرح الإجابة والتشغيل مع استمرار الكاميرا نشطة
  const correctPos = order.indexOf(0);
  const won = results.some((r) => r && r.gained > 0);

  return (
    <div className="classroom">
      {revealed && won && <Confetti count={50} />}
      <header className="class-top">
        <Scoreboard scores={scores} highlight={phase === 'play' ? activeTeams : []} />
        <div className="class-meta">
          <span className="chip"><Icon3D name={MODES[mode].icon} size={22} />{MODES[mode].title}</span>
          {phase === 'play' && <span>سؤال {fmt(index + 1)} / {fmt(questions.length)}</span>}
          {phase === 'play' && !revealed && <span className={`class-timer ${left <= 5 ? 'hurry' : ''}`}>{fmt(left)}</span>}
        </div>
      </header>

      <div className="class-body">
        {phase === 'intro' ? (
          <ClassIntro mode={mode} live={camera} onStart={startGame} onBack={() => setPhase('setup')} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={question.id} className="class-question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="turn-label">
                {mode === 'split'
                  ? 'الفريقان يجاوبان الآن — ارفعن أيديكن!'
                  : `دور ${TEAMS[turnTeam].name} — الفريق الثاني ينتظر`}
              </p>
              <MathText as="div" className="class-prompt">{question.prompt}</MathText>

              <div className="class-options">
                {order.map((originalIndex, pos) => {
                  const state = revealed ? (pos === correctPos ? 'correct' : 'dim') : '';
                  return (
                    <div key={pos} className={`class-option ${state}`}>
                      <div className="class-option-head">
                        <span className="class-num">{fmt(pos + 1)}</span>
                        <FingerIcon count={pos + 1} size={34} />
                        <MathText className="class-text">{question.options[originalIndex].text}</MathText>
                      </div>
                      {activeTeams.map((t) => {
                        const total = votes[t].reduce((a, b) => a + b, 0);
                        const share = total ? (votes[t][pos] / total) * 100 : 0;
                        return (
                          <div key={t} className={`vote ${TEAMS[t].cls}`}>
                            {mode === 'split' && <span className={`team-dot ${TEAMS[t].dot}`} />}
                            <div className="vote-bar"><span style={{ width: `${share}%` }} /></div>
                            <span className="vote-count">{fmt(votes[t][pos])}</span>
                            {!revealed && (
                              <span className="vote-btns">
                                <button onClick={() => bump(t, pos, -1)} aria-label={`إنقاص صوت ${TEAMS[t].name}`}>−</button>
                                <button onClick={() => bump(t, pos, 1)} aria-label={`إضافة صوت ${TEAMS[t].name}`}>+</button>
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {revealed && (
                <motion.div className={`class-result ${won ? 'win' : 'lose'}`} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <div className="result-teams">
                    {activeTeams.map((t) => {
                      const r = results[t];
                      return (
                        <div key={t} className={`result-team ${TEAMS[t].cls}`}>
                          <TeamTag team={t} />
                          <strong>{r && r.total ? `${pct(r.share)} صح` : 'ما فيه أصوات'}</strong>
                          <small>{r && r.gained ? `+${fmt(r.gained)} نقطة` : 'بدون نقاط هالمرة'}</small>
                        </div>
                      );
                    })}
                  </div>
                  <MathText as="p">{question.explanation}</MathText>
                </motion.div>
              )}

              <div className="row" style={{ justifyContent: 'center' }}>
                {!revealed ? (
                  <button className="btn btn-primary btn-lg" onClick={reveal}>اكشفي الإجابة</button>
                ) : (
                  <button className="btn btn-sky btn-lg" onClick={next}>
                    {index + 1 >= questions.length ? 'النتيجة النهائية' : 'السؤال التالي ←'}
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        <aside className="class-side">
          <CameraVotes split={mode === 'split'} onReadings={onReadings} />
          {phase === 'play' && (
            <button className="btn btn-ghost btn-block" onClick={() => setPhase('final')}>إنهاء الجولة</button>
          )}
        </aside>
      </div>
    </div>
  );
}

function Scoreboard({ scores, highlight }: { scores: number[]; highlight: number[] }) {
  return (
    <div className="scoreboard">
      {TEAMS.map((t, i) => (
        <div key={t.name} className={`team ${t.cls} ${highlight.includes(i) ? 'turn' : ''}`}>
          <TeamTag team={i} />
          <strong>{fmt(scores[i])}</strong>
        </div>
      ))}
    </div>
  );
}
