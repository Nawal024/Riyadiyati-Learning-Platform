import type { Level, MathString, QuestionType } from '../types';

/** الصيغة المختصرة للسؤال قبل تحويلها إلى النوع Question */
export interface QuestionInput {
  lessonId: string;
  level: Level;
  type: QuestionType;
  prompt: MathString;
  correct: MathString;
  /** الخيارات الخاطئة بالصيغة [نص الخيار، معرّف المفهوم الخاطئ] */
  wrong: [MathString, string?][];
  explanation: MathString;
}

/**
 * دالة مختصرة لتعريف سؤال في سطر واحد:
 * q(الدرس، المستوى، النوع، نص السؤال، الإجابة الصحيحة، [الخيارات الخاطئة]، الشرح)
 */
export function q(
  lessonId: string,
  level: Level,
  type: QuestionType,
  prompt: MathString,
  correct: MathString,
  wrong: [MathString, string?][],
  explanation: MathString,
): QuestionInput {
  return { lessonId, level, type, prompt, correct, wrong, explanation };
}
