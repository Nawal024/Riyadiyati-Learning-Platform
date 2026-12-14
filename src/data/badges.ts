import type { Progress } from '../lib/progress';
import type { Stats } from '../lib/stats';
import type { IconName } from '../components/Icon3D';

/** الشارات وشروط الحصول عليها وفق تقدم الطالبة */
export interface Badge {
  id: string;
  /** اسم الأيقونة ثلاثية الأبعاد للشارة */
  icon: IconName;
  title: string;
  hint: string;
  earned: (p: Progress, s: Stats) => boolean;
}

export const BADGES: Badge[] = [
  { id: 'first-step', icon: 'footprints', title: 'أول خطوة', hint: 'أجيبي عن أول سؤال',
    earned: (_p, s) => s.answered >= 1 },
  { id: 'law-hero', icon: 'medal', title: 'بطلة القوانين', hint: 'افتحي 15 درسًا في المكتبة',
    earned: (p) => p.lessonsViewed.length >= 15 },
  { id: 'nafs-star', icon: 'medal-star', title: 'نجمة نافس', hint: 'أجيبي 20 إجابة صحيحة في تحدي نافس',
    earned: (_p, s) => s.correct >= 20 },
  { id: 'thinker', icon: 'brain', title: 'عبقرية التفكير', hint: 'حلي 5 ألغاز أو تحديات «اكتشفي الخطأ»',
    earned: (p) => p.puzzlesSolved.length + p.spotErrorsSolved.length >= 5 },
  { id: 'error-hunter', icon: 'magnifier', title: 'صائدة الأخطاء', hint: 'اكتشفي 8 أخطاء في الحلول',
    earned: (p) => p.spotErrorsSolved.length >= 8 },
  { id: 'quick', icon: 'lightning', title: 'سريعة البديهة', hint: 'اجمعي 15 نقطة في تحدي الدقيقة',
    earned: (p) => p.best.minute >= 15 },
  { id: 'unit-master', icon: 'mountain', title: 'وصلت القمة', hint: 'أتقني وحدة كاملة (80٪ أو أكثر)',
    earned: (_p, s) => s.masteredUnits >= 1 },
  { id: 'math-excellent', icon: 'star', title: 'متفوقة الرياضيات', hint: 'دقة 85٪ أو أكثر في 30 سؤالًا على الأقل',
    earned: (_p, s) => s.answered >= 30 && s.accuracy >= 85 },
];
