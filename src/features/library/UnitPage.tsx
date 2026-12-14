import { Link, useParams } from 'react-router-dom';
import { getGrade } from '../../data';
import { fmt, pct } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { lessonMastery } from '../../lib/stats';
import { PageHead } from '../../components/PageHead';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';
import { UnitBadge } from '../../components/UnitBadge';
import { NotFound } from '../../components/NotFound';
import './library.css';

export function UnitPage() {
  const { gradeId, unitId } = useParams();
  const progress = useProgress();
  const grade = getGrade(gradeId);
  const unit = grade?.units.find((u) => u.id === unitId);
  if (!grade || !unit) return <NotFound />;

  return (
    <>
      <PageHead
        back={{ to: '/library', label: 'مكتبة القوانين' }}
        icon={<UnitBadge n={grade.units.indexOf(unit) + 1} size={60} />}
        title={unit.title}
        subtitle={grade.title}
        actions={
          <div className="row">
            <Link to={`/print/${grade.id}/${unit.id}`} className="btn btn-soft">
              <Icon3D name="clipboard" size={28} />
              ملخص للطباعة
            </Link>
            <Link to={`/nafs/play?unit=${unit.id}`} className="btn btn-primary">
              تدربي على الوحدة
            </Link>
          </div>
        }
      />
      <div className="stack">
        {unit.lessons.map((lesson, i) => {
          const m = progress ? lessonMastery(progress, lesson.id) : null;
          return (
            <Link key={lesson.id} to={`/library/${grade.id}/${unit.id}/${lesson.id}`} className="card lesson-row">
              <span className="lesson-num">{fmt(i + 1)}</span>
              <div className="lesson-row-body">
                <strong>
                  <MathText>{lesson.title}</MathText>
                </strong>
                <MathText as="p" className="muted small">
                  {lesson.laws.map((l) => l.formula).join('   •   ')}
                </MathText>
              </div>
              {m !== null && <span className={`chip ${m >= 80 ? 'chip-green' : 'chip-pink'}`}>{pct(m)}</span>}
            </Link>
          );
        })}
      </div>
    </>
  );
}
