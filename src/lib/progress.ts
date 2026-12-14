/**
 * مخزن تقدم الطالبة.
 * يُحفظ محليًا في localStorage، إذ تعمل المنصة دون خادم.
 * تقرأ المكونات البيانات عبر الخطاف useProgress() وتُحدَّث تلقائيًا عند أي تغيير.
 */
import { useSyncExternalStore } from 'react';
import type { GradeId } from '../data/types';

export interface QuestionRecord {
  attempts: number;
  correct: number;
  /** هل كانت آخر محاولة خاطئة؛ لإعادة عرض السؤال */
  lastWrong: boolean;
}

export interface Progress {
  name: string;
  grade: GradeId;
  createdAt: string;
  points: number;
  questions: Record<string, QuestionRecord>;
  misconceptions: Record<string, number>;
  lessonsViewed: string[];
  spotErrorsSolved: string[];
  puzzlesSolved: string[];
  best: { minute: number; race: number; match: number; wheel: number };
}

const KEY = 'qimma.progress.v1';
const listeners = new Set<() => void>();

function load(): Progress | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Progress) : null;
  } catch {
    return null;
  }
}

let state: Progress | null = load();

function save(next: Progress | null) {
  state = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* عند تعذر الوصول إلى التخزين المحلي يستمر الحفظ في الذاكرة */
  }
  listeners.forEach((l) => l());
}

function update(fn: (p: Progress) => Progress) {
  if (state) save(fn(state));
}

export const progressStore = {
  get: () => state,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  start(name: string, grade: GradeId) {
    save({
      name: name.trim(),
      grade,
      createdAt: new Date().toISOString(),
      points: 0,
      questions: {},
      misconceptions: {},
      lessonsViewed: [],
      spotErrorsSolved: [],
      puzzlesSolved: [],
      best: { minute: 0, race: 0, match: 0, wheel: 0 },
    });
  },

  setGrade(grade: GradeId) {
    update((p) => ({ ...p, grade }));
  },

  reset() {
    save(null);
  },

  recordAnswer(questionId: string, isCorrect: boolean, points: number, misconception?: string) {
    update((p) => {
      const prev = p.questions[questionId] ?? { attempts: 0, correct: 0, lastWrong: false };
      const misconceptions = { ...p.misconceptions };
      if (!isCorrect && misconception) {
        misconceptions[misconception] = (misconceptions[misconception] ?? 0) + 1;
      }
      return {
        ...p,
        points: p.points + (isCorrect ? points : 0),
        misconceptions,
        questions: {
          ...p.questions,
          [questionId]: {
            attempts: prev.attempts + 1,
            correct: prev.correct + (isCorrect ? 1 : 0),
            lastWrong: !isCorrect,
          },
        },
      };
    });
  },

  viewLesson(lessonId: string) {
    update((p) =>
      p.lessonsViewed.includes(lessonId) ? p : { ...p, lessonsViewed: [...p.lessonsViewed, lessonId] },
    );
  },

  solve(kind: 'spotErrorsSolved' | 'puzzlesSolved', id: string, points: number) {
    update((p) =>
      p[kind].includes(id) ? p : { ...p, [kind]: [...p[kind], id], points: p.points + points },
    );
  },

  setBest(game: keyof Progress['best'], score: number, points = 0) {
    update((p) => ({
      ...p,
      points: p.points + points,
      best: { ...p.best, [game]: Math.max(p.best[game], score) },
    }));
  },
};

export function useProgress(): Progress | null {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get);
}
