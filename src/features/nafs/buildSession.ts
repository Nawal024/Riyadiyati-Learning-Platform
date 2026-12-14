/** يبني قائمة أسئلة الجلسة وفق الإعدادات الواردة في الرابط */
import { QUESTIONS, questionsFor } from '../../data';
import type { GradeId, Question } from '../../data/types';
import type { Progress } from '../../lib/progress';
import { shuffle } from '../../lib/random';

export type SessionMode = 'practice' | 'retry' | 'exam' | 'final';

export interface SessionConfig {
  mode: SessionMode;
  grade?: GradeId;
  unitId?: string;
  lessonId?: string;
  level?: number;
}

export const MODE_INFO: Record<SessionMode, { title: string; size: number; feedback: boolean }> = {
  practice: { title: 'تحدي نافس', size: 10, feedback: true },
  retry: { title: 'أعيدي أسئلتك الخاطئة', size: 15, feedback: true },
  final: { title: 'الاختبار الختامي للصف', size: 15, feedback: false },
  exam: { title: 'اختبار شامل يحاكي نافس', size: 20, feedback: false },
};

export function readConfig(params: URLSearchParams, fallbackGrade: GradeId): SessionConfig {
  const mode = (params.get('mode') as SessionMode) || 'practice';
  return {
    mode: MODE_INFO[mode] ? mode : 'practice',
    grade: (params.get('grade') as GradeId) || (params.get('unit') || params.get('lesson') ? undefined : fallbackGrade),
    unitId: params.get('unit') ?? undefined,
    lessonId: params.get('lesson') ?? undefined,
    level: params.get('level') ? Number(params.get('level')) : undefined,
  };
}

/** الأسئلة التي كانت آخر محاولة فيها خاطئة */
export function wrongQuestions(progress: Progress, grade?: GradeId): Question[] {
  return QUESTIONS.filter((q) => progress.questions[q.id]?.lastWrong && (!grade || q.grade === grade));
}

export function buildSession(config: SessionConfig, progress: Progress): Question[] {
  const { size } = MODE_INFO[config.mode];
  if (config.mode === 'retry') return shuffle(wrongQuestions(progress, config.grade)).slice(0, size);

  const pool = questionsFor({
    grade: config.grade,
    unitId: config.unitId,
    lessonId: config.lessonId,
    level: config.level,
  });

  if (config.mode === 'exam' || config.mode === 'final') {
    // اختبار متوازن: سؤال من أكبر عدد ممكن من الدروس، مرتبة تصاعديًا حسب المستوى
    const byLesson = new Map<string, Question[]>();
    for (const q of shuffle(pool)) byLesson.set(q.lessonId, [...(byLesson.get(q.lessonId) ?? []), q]);
    const picked: Question[] = [];
    while (picked.length < size && [...byLesson.values()].some((l) => l.length)) {
      for (const list of shuffle([...byLesson.values()])) {
        const q = list.shift();
        if (q && picked.length < size) picked.push(q);
      }
    }
    return picked.sort((a, b) => a.level - b.level);
  }

  // وضع التدريب: الأولوية للأسئلة غير المجربة أو التي أُجيب عنها خطأ
  const fresh = pool.filter((q) => !progress.questions[q.id] || progress.questions[q.id].lastWrong);
  const rest = pool.filter((q) => !fresh.includes(q));
  return [...shuffle(fresh), ...shuffle(rest)].slice(0, size).sort((a, b) => a.level - b.level);
}
