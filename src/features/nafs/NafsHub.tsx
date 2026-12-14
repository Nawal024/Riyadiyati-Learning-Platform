import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GRADES, LEVEL_LABEL, questionsFor } from '../../data';
import type { GradeId } from '../../data/types';
import { fmt } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { PageHead } from '../../components/PageHead';
import { Icon3D } from '../../components/Icon3D';
import { wrongQuestions } from './buildSession';
import './nafs.css';

export function NafsHub() {
  const progress = useProgress()!;
  const [gradeId, setGradeId] = useState<GradeId>(progress.grade);
  const [unitId, setUnitId] = useState('');
  const [level, setLevel] = useState(0);
  const grade = GRADES.find((g) => g.id === gradeId)!;
  const wrongCount = wrongQuestions(progress, gradeId).length;
  const available = questionsFor({ grade: gradeId, unitId: unitId || undefined, level: level || undefined }).length;

  const params = new URLSearchParams({ grade: gradeId });
  if (unitId) params.set('unit', unitId);
  if (level) params.set('level', String(level));

  return (
    <>
      <PageHead
        icon="trophy"
        title="تحدي نافس"
        subtitle="أسئلة بنمط نافس، وكل إجابة خاطئة تخبرك بالضبط وين كان الفهم الغلط."
      />

      <div className="nafs-modes">
        <section className="card stack nafs-setup">
          <h2 className="section-title">جهّزي تحديك</h2>

          <div className="stack" style={{ gap: 'var(--space-2)' }}>
            <span className="label">الصف</span>
            <div className="seg">
              {GRADES.map((g) => (
                <button key={g.id} className={g.id === gradeId ? 'active' : ''} onClick={() => { setGradeId(g.id); setUnitId(''); }}>
                  {g.title}
                </button>
              ))}
            </div>
          </div>

          <label className="stack" style={{ gap: 'var(--space-2)' }}>
            <span className="label">الوحدة</span>
            <select className="input" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              <option value="">كل الوحدات</option>
              {grade.units.map((u) => (
                <option key={u.id} value={u.id}>{u.icon} {u.title}</option>
              ))}
            </select>
          </label>

          <div className="stack" style={{ gap: 'var(--space-2)' }}>
            <span className="label">المستوى</span>
            <div className="seg">
              <button className={level === 0 ? 'active' : ''} onClick={() => setLevel(0)}>متدرج</button>
              {([1, 2, 3] as const).map((l) => (
                <button key={l} className={level === l ? 'active' : ''} onClick={() => setLevel(l)}>
                  {LEVEL_LABEL[l]}
                </button>
              ))}
            </div>
          </div>

          <Link
            to={`/nafs/play?${params}`}
            className={`btn btn-primary btn-lg btn-block ${available ? '' : 'disabled-link'}`}
            aria-disabled={!available}
          >
            ابدئي التحدي ({fmt(Math.min(10, available))} أسئلة)
          </Link>
        </section>

        <div className="stack">
          <Link to={`/nafs/play?mode=retry&grade=${gradeId}`} className={`mode-card tone-pink ${wrongCount ? '' : 'disabled-link'}`}>
            <Icon3D name="refresh" size={60} />
            <div>
              <h3>أعيدي أسئلتك الخاطئة</h3>
              <p>{wrongCount ? `${fmt(wrongCount)} أسئلة تنتظر فرصة ثانية` : 'ما عندك أسئلة خاطئة حاليًا'}</p>
            </div>
          </Link>
          <Link to={`/nafs/play?mode=final&grade=${gradeId}`} className="mode-card tone-sky">
            <Icon3D name="clipboard" size={60} />
            <div>
              <h3>الاختبار الختامي — {grade.title}</h3>
              <p>{fmt(15)} سؤالًا من كل وحدات الصف، والنتيجة في النهاية</p>
            </div>
          </Link>
          <Link to="/nafs/play?mode=exam&grade=g3" className="mode-card tone-mix">
            <Icon3D name="target" size={60} />
            <div>
              <h3>اختبار شامل يحاكي نافس</h3>
              <p>{fmt(20)} سؤالًا بتوقيت، بدون تلميحات، ومراجعة كاملة في النهاية</p>
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
