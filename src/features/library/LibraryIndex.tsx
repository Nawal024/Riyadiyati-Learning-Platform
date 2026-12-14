import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GRADES } from '../../data';
import type { GradeId } from '../../data/types';
import { fmt } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { searchLessons } from '../../lib/search';
import { PageHead } from '../../components/PageHead';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';
import { UnitBadge } from '../../components/UnitBadge';
import './library.css';

export function LibraryIndex() {
  const progress = useProgress();
  const [gradeId, setGradeId] = useState<GradeId>(progress?.grade ?? 'g3');
  const [query, setQuery] = useState('');
  const results = searchLessons(query);
  const grade = GRADES.find((g) => g.id === gradeId)!;

  return (
    <>
      <PageHead icon="books" title="مكتبة القوانين" subtitle="ابحثي عن أي قانون أو درس، أو تصفحي حسب الصف والوحدة." />

      <div className="search-box">
        <Icon3D name="magnifier" size={30} />
        <input
          className="input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="اكتبي اسم القانون أو الدرس… مثل: الميل، فيثاغورس، المتباينات"
          aria-label="بحث في القوانين"
        />
      </div>

      {query.trim() ? (
        <section className="stack" aria-live="polite">
          <p className="muted small">{fmt(results.length)} نتيجة</p>
          {results.map(({ grade: g, unit, lesson }) => (
            <Link key={lesson.id} to={`/library/${g.id}/${unit.id}/${lesson.id}`} className="card search-result">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <strong><MathText>{lesson.title}</MathText></strong>
                <span className="chip">{g.title}</span>
              </div>
              <MathText as="p" className="muted">{lesson.laws[0].formula}</MathText>
            </Link>
          ))}
          {!results.length && <div className="note">ما لقينا نتيجة. جربي كلمة أقصر أو اسمًا آخر للقانون.</div>}
        </section>
      ) : (
        <>
          <div className="tabs" role="tablist">
            {GRADES.map((g) => (
              <button
                key={g.id}
                role="tab"
                aria-selected={g.id === gradeId}
                className={`tab ${g.id === gradeId ? 'active' : ''}`}
                onClick={() => setGradeId(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
          {grade.depth === 'core' && (
            <p className="muted small" style={{ marginBottom: 'var(--space-4)' }}>
              يعرض هذا الصف أهم الوحدات وأهم القوانين.
            </p>
          )}
          <div className="grid-cards">
            {grade.units.map((unit, i) => (
              <Link
                key={unit.id}
                to={`/library/${grade.id}/${unit.id}`}
                className={`section-card ${i % 2 ? 'tone-pink' : 'tone-sky'}`}
              >
                <UnitBadge n={i + 1} tone={i % 2 ? 'pink' : 'sky'} size={56} />
                <h3>{unit.title}</h3>
                <p>{fmt(unit.lessons.length)} دروس</p>
                <ul className="unit-lessons">
                  {unit.lessons.map((l) => (
                    <li key={l.id}>
                      <MathText>{l.title}</MathText>
                    </li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
