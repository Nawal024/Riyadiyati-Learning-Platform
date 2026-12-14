import { motion } from 'framer-motion';
import { fmt } from '../../lib/digits';
import type { Votes } from '../../lib/handVote';
import { FingerIcon } from './FingerIcon';
import { TeamTag } from './TeamTag';
import { Icon3D } from '../../components/Icon3D';
import { MODES, POINTS, ROUND, SECONDS, TEAMS, TIPS, type ClassMode } from './modes';

interface Props {
  mode: ClassMode;
  /** أصوات الكاميرا الحية لكل فريق، لتجربة التصويت قبل البدء */
  live: [Votes, Votes];
  onStart: () => void;
  onBack: () => void;
}

/** يستبدل {correct} و {bonus} في النصوص بقيم النقاط الفعلية */
const fill = (text: string) =>
  text.replace('{correct}', fmt(POINTS.correct)).replace('{bonus}', fmt(POINTS.bonus));

/** شاشة «طريقة اللعب» التي تسبق الأسئلة */
export function ClassIntro({ mode, live, onStart, onBack }: Props) {
  const info = MODES[mode];
  const raised = live.map((v) => v.reduce((a, b) => a + b, 0));

  return (
    <motion.div className="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="intro-head">
        <Icon3D name={info.icon} size={84} />
        <div>
          <h2>طريقة اللعب: {info.title}</h2>
          <p className="muted">{info.short}</p>
        </div>
      </div>

      <div className="intro-grid">
        <section className="card stack">
          <h3 className="section-title">١. كيف نتقسم؟</h3>
          {mode === 'split' ? <SplitDiagram /> : <TurnsDiagram />}
          <ol className="intro-steps">
            {info.steps.map((step) => (
              <li key={step}>{fill(step)}</li>
            ))}
          </ol>
        </section>

        <section className="card stack">
          <h3 className="section-title">٢. كيف أجاوب؟</h3>
          <p className="muted small">ارفعي يدك بعدد أصابع رقم الإجابة الصحيحة:</p>
          <div className="finger-chart">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="finger-cell">
                <FingerIcon count={n} />
                <strong>الإجابة {fmt(n)}</strong>
              </div>
            ))}
          </div>
          <ul className="intro-tips">
            {TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card stack try-it">
        <h3 className="section-title"><Icon3D name="target" size={36} />٣. جرّبن قبل ما نبدأ</h3>
        <p>
          شغّلي الكاميرا من الجانب، ثم اطلبي من الكل يرفعن <strong>إصبعين</strong>. تأكدي إن الرقم يطلع فوق كل يد
          {mode === 'split' ? '، وإن كل يد تتلوّن بلون فريقها.' : '.'}
        </p>
        <div className="try-counts">
          {mode === 'split' ? (
            TEAMS.map((t, i) => (
              <div key={t.name} className={`try-team ${t.cls}`}>
                <TeamTag team={i} />
                <strong>{fmt(raised[i])}</strong>
                <small>يد مقروءة</small>
              </div>
            ))
          ) : (
            <div className="try-team team-sky">
              <span className="team-tag"><Icon3D name="hand" size={26} />الأيدي المقروءة</span>
              <strong>{fmt(raised[0] + raised[1])}</strong>
              <small>يد</small>
            </div>
          )}
        </div>
        <p className="muted small">
          الجولة {fmt(ROUND)} أسئلة، ولكل سؤال {fmt(SECONDS)} ثانية. الكاميرا اختيارية: بدونها تسجّل المعلمة الأصوات بأزرار + و −.
        </p>
      </section>

      <div className="row intro-actions">
        <button className="btn btn-primary btn-lg" onClick={onStart}><Icon3D name="rocket" size={32} />جاهزات! ابدئي الأسئلة</button>
        <button className="btn btn-soft btn-lg" onClick={onBack}>→ تغيير الإعدادات</button>
      </div>
    </motion.div>
  );
}

/** رسم توضيحي: الشاشة مقسومة نصفين، وكل فريق في جهة */
function SplitDiagram() {
  const seats = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="diagram" viewBox="0 0 320 190" role="img" aria-label="الفصل مقسوم: فريق السماء يمين وفريق الوردي يسار">
      <rect x="70" y="8" width="180" height="34" rx="8" fill="#12304d" />
      <rect x="160" y="12" width="86" height="26" rx="5" fill="#b5e6fd" />
      <rect x="74" y="12" width="86" height="26" rx="5" fill="#ffc6de" />
      <line x1="160" y1="10" x2="160" y2="40" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" />
      <text x="160" y="58" textAnchor="middle" fontSize="11" fill="#4b6580">السبورة والكاميرا</text>
      <line x1="160" y1="70" x2="160" y2="182" stroke="#8aa0b6" strokeWidth="2" strokeDasharray="5 5" />
      <rect x="168" y="70" width="146" height="112" rx="14" fill="#eef9ff" stroke="#7dd3fc" />
      <rect x="6" y="70" width="146" height="112" rx="14" fill="#fff3f8" stroke="#ff9cc6" />
      {seats.map((i) => (
        <g key={i}>
          <circle cx={196 + (i % 3) * 45} cy={112 + Math.floor(i / 3) * 34} r="11" fill="#38bdf8" />
          <circle cx={34 + (i % 3) * 45} cy={112 + Math.floor(i / 3) * 34} r="11" fill="#ff6fab" />
        </g>
      ))}
      <text x="241" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0369a1">فريق السماء</text>
      <text x="79" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e83584">فريق الوردي</text>
    </svg>
  );
}

/** رسم توضيحي: الدور يتبدّل بين الفريقين */
function TurnsDiagram() {
  const qs = [1, 2, 3, 4];
  return (
    <svg className="diagram" viewBox="0 0 320 150" role="img" aria-label="الأسئلة تتبدّل بين الفريقين">
      {qs.map((q, i) => {
        const sky = i % 2 === 0;
        const x = 280 - i * 78;
        return (
          <g key={q}>
            <rect x={x - 32} y="30" width="64" height="64" rx="16" fill={sky ? '#d9f2ff' : '#ffe3ef'} stroke={sky ? '#38bdf8' : '#ff6fab'} strokeWidth="2" />
            <text x={x} y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#12304d">سؤال {fmt(q)}</text>
            <circle cx={x} cy="77" r="7" fill={sky ? '#0ea5e9' : '#ff4f9a'} />
            {i < 3 && <text x={x - 39} y="68" textAnchor="middle" fontSize="18" fill="#8aa0b6">←</text>}
          </g>
        );
      })}
      <text x="160" y="126" textAnchor="middle" fontSize="12.5" fill="#4b6580">الفريق صاحب الدور فقط يرفع يده</text>
    </svg>
  );
}
