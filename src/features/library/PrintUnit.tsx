import { useNavigate, useParams } from 'react-router-dom';
import { SITE } from '../../config/site';
import { getGrade } from '../../data';
import { MathText } from '../../components/MathText';
import { LogoMark } from '../../components/Logo';
import { Icon3D } from '../../components/Icon3D';
import { NotFound } from '../../components/NotFound';
import './print.css';

/** ملخص الوحدة في صفحة واحدة مهيأة للطباعة */
export function PrintUnit() {
  const { gradeId, unitId } = useParams();
  const navigate = useNavigate();
  const grade = getGrade(gradeId);
  const unit = grade?.units.find((u) => u.id === unitId);
  if (!grade || !unit) return <NotFound />;

  return (
    <div className="print-page">
      <div className="print-toolbar no-print">
        <button className="btn btn-primary" onClick={() => window.print()}><Icon3D name="clipboard" size={26} />اطبعي الملخص</button>
        <button className="btn btn-soft" onClick={() => navigate(-1)}>→ رجوع</button>
      </div>
      <header className="print-head">
        <LogoMark size={52} />
        <div>
          <h1>ملخص قوانين: {unit.title}</h1>
          <p>{grade.title} • {SITE.name} • {SITE.teacher}</p>
        </div>
      </header>
      <div className="print-grid">
        {unit.lessons.map((lesson) => (
          <section key={lesson.id} className="print-lesson">
            <h2><MathText>{lesson.title}</MathText></h2>
            {lesson.laws.map((law) => (
              <div key={law.title} className="print-law">
                <span>{law.title}</span>
                <MathText as="div" className="print-formula">{law.formula}</MathText>
              </div>
            ))}
            {lesson.trap && (
              <p className="print-trap">
                <Icon3D name="lightning" size={18} /> <MathText>{lesson.trap}</MathText>
              </p>
            )}
          </section>
        ))}
      </div>
      <footer className="print-foot">{SITE.slogan}</footer>
    </div>
  );
}
