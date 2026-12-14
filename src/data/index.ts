/**
 * نقطة الوصول الموحدة لبيانات المنصة.
 * تُضاف الدروس والأسئلة في ملفات content و questions، وتُحدَّث الفهارس هنا تلقائيًا.
 */
import { grade1 } from './content/grade1';
import { grade2 } from './content/grade2';
import { grade3 } from './content/grade3';
import { grade3Questions } from './questions/grade3';
import { grade1Questions, grade2Questions } from './questions/grades1-2';
import type { QuestionInput } from './questions/builder';
import type { Grade, GradeId, Lesson, Question, Unit } from './types';

export const GRADES: Grade[] = [grade1, grade2, grade3];

export function getGrade(id: string | undefined): Grade | undefined {
  return GRADES.find((g) => g.id === id);
}

export interface LessonRef {
  grade: Grade;
  unit: Unit;
  lesson: Lesson;
}

/** فهرس يربط معرّف الدرس بالصف والوحدة التابع لها */
export const LESSONS: Record<string, LessonRef> = {};
for (const grade of GRADES) {
  for (const unit of grade.units) {
    for (const lesson of unit.lessons) {
      LESSONS[lesson.id] = { grade, unit, lesson };
    }
  }
}

function build(inputs: QuestionInput[]): Question[] {
  const counter: Record<string, number> = {};
  return inputs.map((input) => {
    const ref = LESSONS[input.lessonId];
    if (!ref) throw new Error(`سؤال مرتبط بدرس غير موجود: ${input.lessonId}`);
    counter[input.lessonId] = (counter[input.lessonId] ?? 0) + 1;
    const [w1, w2, w3] = input.wrong;
    return {
      id: `${input.lessonId}-q${counter[input.lessonId]}`,
      grade: ref.grade.id,
      unitId: ref.unit.id,
      lessonId: input.lessonId,
      level: input.level,
      type: input.type,
      prompt: input.prompt,
      options: [
        { text: input.correct },
        { text: w1[0], misconception: w1[1] },
        { text: w2[0], misconception: w2[1] },
        { text: w3[0], misconception: w3[1] },
      ],
      explanation: input.explanation,
    };
  });
}

export const QUESTIONS: Question[] = build([...grade1Questions, ...grade2Questions, ...grade3Questions]);

export function questionsFor(filter: {
  grade?: GradeId;
  unitId?: string;
  lessonId?: string;
  level?: number;
}): Question[] {
  return QUESTIONS.filter(
    (q) =>
      (!filter.grade || q.grade === filter.grade) &&
      (!filter.unitId || q.unitId === filter.unitId) &&
      (!filter.lessonId || q.lessonId === filter.lessonId) &&
      (!filter.level || q.level === filter.level),
  );
}

export const QUESTION_TYPE_LABEL = {
  nafs: 'نمط نافس',
  higher: 'تفكير عليا',
  life: 'مسألة حياتية',
} as const;

export const LEVEL_LABEL = { 1: 'سهل', 2: 'متوسط', 3: 'متقدم' } as const;
