/** بحث في الدروس والقوانين يتجاهل التشكيل والفروق الإملائية البسيطة */
import { LESSONS, type LessonRef } from '../data';

function normalize(text: string): string {
  return text
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[{}^_]/g, ' ')
    .toLowerCase();
}

const index = Object.values(LESSONS).map((ref) => ({
  ref,
  title: normalize(ref.lesson.title),
  body: normalize(
    [
      ref.unit.title,
      ref.lesson.explanation,
      ...ref.lesson.laws.map((l) => `${l.title} ${l.formula}`),
      ...(ref.lesson.keywords ?? []),
    ].join(' '),
  ),
}));

export function searchLessons(query: string, limit = 8): LessonRef[] {
  const words = normalize(query).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  return index
    .map((item) => {
      let score = 0;
      for (const w of words) {
        if (item.title.includes(w)) score += 3;
        else if (item.body.includes(w)) score += 1;
        else return { item, score: 0 };
      }
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item.ref);
}
