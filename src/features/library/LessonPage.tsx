import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getGrade, questionsFor } from '../../data';
import { fmt } from '../../lib/digits';
import { progressStore } from '../../lib/progress';
import { PageHead } from '../../components/PageHead';
import { MathText } from '../../components/MathText';
import { Icon3D } from '../../components/Icon3D';
import { NotFound } from '../../components/NotFound';
import './library.css';

/** تحويل رابط YouTube إلى رابط التضمين */
function toEmbed(url: string): string {
  const id = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : url;
}

export function LessonPage() {
  const { gradeId, unitId, lessonId } = useParams();
  const grade = getGrade(gradeId);
  const unit = grade?.units.find((u) => u.id === unitId);
  const lessonIndex = unit?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = unit?.lessons[lessonIndex];
  const [shownSteps, setShownSteps] = useState(0);

  useEffect(() => {
    if (lesson) progressStore.viewLesson(lesson.id);
    setShownSteps(0);
  }, [lesson]);

  if (!grade || !unit || !lesson) return <NotFound />;

  const { example } = lesson;
  const allShown = shownSteps > example.steps.length;
  const next = unit.lessons[lessonIndex + 1];
  const practiceCount = questionsFor({ lessonId: lesson.id }).length;

  return (
    <article className="lesson">
      <PageHead
        back={{ to: `/library/${grade.id}/${unit.id}`, label: unit.title }}
        title={<MathText>{lesson.title}</MathText>}
        subtitle={`${grade.title} • ${unit.title}`}
      />

      <section aria-labelledby="laws-title" className="stack">
        <h2 id="laws-title" className="section-title"><Icon3D name="books" size={36} />أهم القوانين</h2>
        <div className="laws">
          {lesson.laws.map((law) => (
            <div key={law.title} className="law-card">
              <span className="law-title">{law.title}</span>
              <MathText as="div" className="law-formula">{law.formula}</MathText>
            </div>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2 className="section-title"><Icon3D name="bulb" size={36} />الفكرة ببساطة</h2>
        <MathText as="p" className="lesson-text">{lesson.explanation}</MathText>
      </section>

      <section className="card stack example">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="section-title"><Icon3D name="pencil" size={36} />مثال محلول</h2>
          <span className="chip chip-pink">اكشفي الحل خطوة خطوة</span>
        </div>
        <MathText as="div" className="example-problem">{example.problem}</MathText>
        <ol className="steps">
          <AnimatePresence>
            {example.steps.slice(0, shownSteps).map((step, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <span className="step-num">{fmt(i + 1)}</span>
                <MathText>{step}</MathText>
              </motion.li>
            ))}
            {allShown && (
              <motion.li key="answer" className="step-answer" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <span className="step-num">✓</span>
                <MathText>{example.answer}</MathText>
              </motion.li>
            )}
          </AnimatePresence>
        </ol>
        {!allShown ? (
          <div className="row">
            <button className="btn btn-sky" onClick={() => setShownSteps((s) => s + 1)}>
              {shownSteps < example.steps.length ? 'الخطوة التالية' : 'أظهري الإجابة'}
            </button>
            <button className="btn btn-ghost" onClick={() => setShownSteps(example.steps.length + 1)}>
              أظهري الحل كاملًا
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setShownSteps(0)}>
            ↺ أعيدي المثال
          </button>
        )}
      </section>

      <section className="stack">
        <h2 className="section-title"><Icon3D name="clipboard" size={36} />ملاحظات مهمة</h2>
        {lesson.notes.map((note) => (
          <MathText key={note} as="div" className="note">{note}</MathText>
        ))}
        {lesson.trap && (
          <div className="note note-pink">
            <strong className="note-title"><Icon3D name="lightning" size={26} />فخ شائع: </strong>
            <MathText>{lesson.trap}</MathText>
          </div>
        )}
      </section>

      {lesson.video && (
        <section className="stack">
          <h2 className="section-title"><Icon3D name="camera" size={36} />فيديو توضيحي</h2>
          <div className="video">
            <iframe src={toEmbed(lesson.video)} title={lesson.title} allowFullScreen loading="lazy" />
          </div>
        </section>
      )}

      <div className="lesson-actions">
        {practiceCount > 0 && (
          <Link to={`/nafs/play?lesson=${lesson.id}`} className="btn btn-primary btn-lg">
            تدربي على الدرس ({fmt(practiceCount)} أسئلة)
          </Link>
        )}
        {next && (
          <Link to={`/library/${grade.id}/${unit.id}/${next.id}`} className="btn btn-soft btn-lg">
            الدرس التالي ←
          </Link>
        )}
      </div>
    </article>
  );
}
