/**
 * حساب الإحصاءات ونسب الإتقان من تقدم الطالبة.
 * إتقان الدرس = نسبة أسئلته التي كانت آخر إجابة عنها صحيحة.
 */
import { BADGES } from '../data/badges';
import { GRADES, LESSONS, QUESTIONS } from '../data';
import type { GradeId } from '../data/types';
import type { Progress } from './progress';

export interface Stats {
  answered: number;
  correct: number;
  accuracy: number;
  masteredUnits: number;
}

export const MASTERY_THRESHOLD = 80;

export function computeStats(p: Progress): Stats {
  let answered = 0;
  let correct = 0;
  for (const rec of Object.values(p.questions)) {
    answered += rec.attempts;
    correct += rec.correct;
  }
  const masteredUnits = GRADES.flatMap((g) => g.units).filter(
    (u) => (unitMastery(p, u.id) ?? 0) >= MASTERY_THRESHOLD,
  ).length;
  return {
    answered,
    correct,
    accuracy: answered ? (correct / answered) * 100 : 0,
    masteredUnits,
  };
}

/** نسبة إتقان الدرس (0–100)، أو null إذا لم يُجرَّب */
export function lessonMastery(p: Progress, lessonId: string): number | null {
  const qs = QUESTIONS.filter((q) => q.lessonId === lessonId);
  if (!qs.length) return null;
  const tried = qs.filter((q) => p.questions[q.id]);
  if (!tried.length) return null;
  const solid = qs.filter((q) => p.questions[q.id] && !p.questions[q.id].lastWrong).length;
  return (solid / qs.length) * 100;
}

/** نسبة إتقان الوحدة؛ الدروس غير المجربة تُحتسب صفرًا */
export function unitMastery(p: Progress, unitId: string): number | null {
  const lessons = Object.values(LESSONS).filter((r) => r.unit.id === unitId);
  const values = lessons.map((r) => lessonMastery(p, r.lesson.id));
  if (values.every((v) => v === null)) return null;
  return values.reduce<number>((sum, v) => sum + (v ?? 0), 0) / values.length;
}

export function gradeMastery(p: Progress, grade: GradeId): number {
  const g = GRADES.find((x) => x.id === grade);
  if (!g) return 0;
  const values = g.units.map((u) => unitMastery(p, u.id) ?? 0);
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function topMisconceptions(p: Progress, limit = 5): { id: string; count: number }[] {
  return Object.entries(p.misconceptions)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** تصنيف الدروس إلى متقنة، ومجربة تحتاج مراجعة */
export function strengthsAndGaps(p: Progress) {
  const strengths: string[] = [];
  const gaps: string[] = [];
  for (const id of Object.keys(LESSONS)) {
    const m = lessonMastery(p, id);
    if (m === null) continue;
    if (m >= MASTERY_THRESHOLD) strengths.push(id);
    else if (m < 60) gaps.push(id);
  }
  return { strengths, gaps };
}

export function earnedBadges(p: Progress) {
  const stats = computeStats(p);
  return BADGES.filter((b) => b.earned(p, stats));
}
