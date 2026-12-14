import type { GradeId, MathString } from '../types';

/** أنشطة اكتشاف الخطأ: كل نشاط حلٌّ يحتوي خطوة خاطئة واحدة */
export interface SpotErrorItem {
  id: string;
  grade: GradeId;
  problem: MathString;
  steps: MathString[];
  /** رقم السطر الذي يحتوي الخطأ (يبدأ من صفر) */
  wrongIndex: number;
  explanation: MathString;
}

export const spotErrors: SpotErrorItem[] = [
  {
    id: 'se-distribute', grade: 'g2', problem: 'حلي: 2(س + 3) = 14',
    steps: ['2س + 3 = 14', '2س = 11', 'س = 5.5'], wrongIndex: 0,
    explanation: 'التوزيع ناقص: 2(س + 3) = 2س + 6. الحل الصحيح: 2س = 8 ⟸ س = 4.',
  },
  {
    id: 'se-ineq-flip', grade: 'g3', problem: 'حلي: −4س > 12',
    steps: ['{−4س/−4} > {12/−4}', 'س > −3'], wrongIndex: 1,
    explanation: 'عند القسمة على −4 ينقلب الرمز: س < −3.',
  },
  {
    id: 'se-square-sum', grade: 'g3', problem: 'وسّعي: (س + 5)^2',
    steps: ['(س + 5)^2 = س^2 + 5^2', '= س^2 + 25'], wrongIndex: 0,
    explanation: 'نسيان الحد الأوسط: (س + 5)^2 = س^2 + 10س + 25.',
  },
  {
    id: 'se-exp', grade: 'g3', problem: 'بسّطي: س^3 × س^4',
    steps: ['س^3 × س^4 = س^{3 × 4}', '= س^12'], wrongIndex: 0,
    explanation: 'عند ضرب القوى نجمع الأسس: س^{3 + 4} = س^7.',
  },
  {
    id: 'se-slope', grade: 'g3', problem: 'أوجدي ميل المستقيم المار بـ (2، 3) و (5، 9)',
    steps: ['م = {5 − 2/9 − 3}', 'م = {3/6}', 'م = {1/2}'], wrongIndex: 0,
    explanation: 'الميل = فرق الصادات ÷ فرق السينات: {9 − 3/5 − 2} = {6/3} = 2.',
  },
  {
    id: 'se-pyth', grade: 'g2', problem: 'مثلث قائم وتره 10 وأحد ضلعيه 6. أوجدي الضلع الآخر',
    steps: ['ب^2 = 10^2 + 6^2', 'ب^2 = 136', 'ب = √{136}'], wrongIndex: 0,
    explanation: 'لإيجاد ضلع قائم نطرح: ب^2 = 100 − 36 = 64 ⟸ ب = 8.',
  },
  {
    id: 'se-median', grade: 'g1', problem: 'أوجدي وسيط البيانات: 8، 2، 9، 4، 6',
    steps: ['عدد القيم 5 (فردي)', 'القيمة في المنتصف هي 9', 'الوسيط = 9'], wrongIndex: 1,
    explanation: 'لازم نرتب أولًا: 2، 4، 6، 8، 9 ⟸ الوسيط 6.',
  },
  {
    id: 'se-neg', grade: 'g1', problem: 'أوجدي: −3 − (−5)',
    steps: ['−3 − (−5) = −3 − 5', '= −8'], wrongIndex: 0,
    explanation: 'طرح السالب = جمع الموجب: −3 + 5 = 2.',
  },
  {
    id: 'se-factor', grade: 'g3', problem: 'حللي: س^2 − 5س + 6',
    steps: ['عددان حاصل ضربهما 6 ومجموعهما −5', 'العددان هما 2 و 3', '(س + 2)(س + 3)'], wrongIndex: 1,
    explanation: 'المجموع سالب والضرب موجب ⟸ العددان سالبان: −2 و −3. الناتج (س − 2)(س − 3).',
  },
  {
    id: 'se-fraction', grade: 'g1', problem: 'أوجدي: {1/2} + {1/3}',
    steps: ['{1/2} + {1/3} = {1 + 1/2 + 3}', '= {2/5}'], wrongIndex: 0,
    explanation: 'لا نجمع المقامات. نوحدها: {3/6} + {2/6} = {5/6}.',
  },
  {
    id: 'se-percent', grade: 'g2', problem: 'سعر 200 ريال وخصم 25٪. أوجدي السعر بعد الخصم',
    steps: ['الخصم = {25/100} × 200 = 50', 'السعر بعد الخصم = 200 + 50', '= 250 ريالًا'], wrongIndex: 1,
    explanation: 'الخصم يُطرح: 200 − 50 = 150 ريالًا.',
  },
  {
    id: 'se-quad', grade: 'g3', problem: 'أوجدي محور التماثل للدالة ص = س^2 + 6س + 2',
    steps: ['أ = 1 ، ب = 6', 'س = {ب/2أ}', 'س = 3'], wrongIndex: 1,
    explanation: 'القانون س = {−ب/2أ} ⟸ س = −3.',
  },
];
