/** سجل بطاقات الإنجاز المعتمدة، محفوظ محليًا على جهاز المعلمة */
import { useSyncExternalStore } from 'react';
import type { CardPayload } from '../../lib/verifyCode';

export interface ClassEntry {
  id: string;
  name: string;
  payload: CardPayload;
  addedAt: string;
}

const KEY = 'qimma.teacher.v1';
const listeners = new Set<() => void>();

function load(): ClassEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

let entries = load();

function save(next: ClassEntry[]) {
  entries = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* عند تعذر التخزين المحلي يستمر العمل بالذاكرة */
  }
  listeners.forEach((l) => l());
}

export const teacherStore = {
  get: () => entries,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** تستبدل البطاقة الأحدث بطاقة الطالبة السابقة */
  add(name: string, payload: CardPayload) {
    const rest = entries.filter((e) => e.name !== name || e.payload.grade !== payload.grade);
    save([{ id: `${Date.now()}`, name, payload, addedAt: new Date().toISOString() }, ...rest]);
  },
  remove(id: string) {
    save(entries.filter((e) => e.id !== id));
  },
  clear() {
    save([]);
  },
};

export function useClassEntries() {
  return useSyncExternalStore(teacherStore.subscribe, teacherStore.get);
}

const UNLOCK_KEY = 'qimma.teacher.unlocked';
export const teacherLock = {
  isUnlocked: () => sessionStorage.getItem(UNLOCK_KEY) === '1',
  unlock: () => sessionStorage.setItem(UNLOCK_KEY, '1'),
};
