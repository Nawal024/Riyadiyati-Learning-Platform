/** مولد أسئلة الحساب الذهني لتحدي الدقيقة وألعاب السرعة */
import type { GradeId } from '../data/types';
import { randInt, shuffle } from './random';

/** تنسيق العدد السالب بعلامة الطرح الرياضية (−) */
export const signed = (n: number) => (n < 0 ? `−${-n}` : `${n}`);

export interface MentalQuestion {
  text: string;
  answer: number;
  options: number[];
}

function makeOptions(answer: number): number[] {
  const set = new Set<number>([answer]);
  const offsets = [1, -1, 2, -2, 10, -10, 3, -3, 5];
  while (set.size < 4) {
    const candidate = answer + offsets[randInt(0, offsets.length - 1)] * (Math.random() < 0.3 ? -1 : 1);
    set.add(candidate);
  }
  return shuffle([...set]);
}

export function mentalQuestion(grade: GradeId): MentalQuestion {
  const allowNegative = grade !== 'g1';
  const kind = randInt(0, grade === 'g3' ? 5 : 4);
  let text = '';
  let answer = 0;
  switch (kind) {
    case 0: {
      const a = randInt(allowNegative ? -20 : 2, 40);
      const b = randInt(2, 30);
      text = `${signed(a)} + ${b}`;
      answer = a + b;
      break;
    }
    case 1: {
      const a = randInt(5, 40);
      const b = randInt(2, allowNegative ? 50 : a);
      text = `${a} − ${b}`;
      answer = a - b;
      break;
    }
    case 2: {
      const a = randInt(2, 12) * (allowNegative && Math.random() < 0.3 ? -1 : 1);
      const b = randInt(2, 12);
      text = `${signed(a)} × ${b}`;
      answer = a * b;
      break;
    }
    case 3: {
      const b = randInt(2, 12);
      const ans = randInt(2, 12);
      text = `${b * ans} ÷ ${b}`;
      answer = ans;
      break;
    }
    case 4: {
      const a = randInt(2, 15);
      text = `${a}^2`;
      answer = a * a;
      break;
    }
    default: {
      const percent = [10, 20, 25, 50][randInt(0, 3)];
      const base = randInt(2, 20) * 20;
      text = `${percent}٪ من ${base}`;
      answer = (percent * base) / 100;
    }
  }
  return { text, answer, options: makeOptions(answer) };
}
