/** الأنواع الأساسية لبيانات المنصة */

export type GradeId = 'g1' | 'g2' | 'g3';
export type Level = 1 | 2 | 3;

/**
 * صيغة كتابة الرياضيات داخل النصوص (تُعرض عبر المكون <MathText>):
 *   {أ/ب}      كسر
 *   س^2 أو س^{ن+1}   أس
 *   √{25}      جذر
 *   س_1        رمز سفلي
 * تُكتب الأرقام 0-9 وتُحوَّل تلقائيًا وفق الإعداد.
 */
export type MathString = string;

export interface Law {
  title: string;
  formula: MathString;
}

export interface WorkedExample {
  problem: MathString;
  steps: MathString[];
  answer: MathString;
}

export interface Lesson {
  id: string;
  title: string;
  laws: Law[];
  explanation: string;
  example: WorkedExample;
  notes: string[];
  /** المفهوم الخاطئ الشائع المرتبط بالدرس */
  trap?: string;
  /** كلمات مفتاحية إضافية لتحسين نتائج البحث */
  keywords?: string[];
  /** رابط فيديو توضيحي اختياري؛ يُعرض في صفحة الدرس عند توفره */
  video?: string;
}

export interface Unit {
  id: string;
  title: string;
  icon: string;
  lessons: Lesson[];
}

export interface Grade {
  id: GradeId;
  title: string;
  short: string;
  /** هل الصف مغطى بالكامل أم بأهم وحداته */
  depth: 'full' | 'core';
  units: Unit[];
}

export type QuestionType = 'nafs' | 'higher' | 'life';

export interface QuestionOption {
  text: MathString;
  /** معرّف المفهوم الخاطئ المرتبط بالخيار (للخيارات الخاطئة فقط) */
  misconception?: string;
}

export interface Question {
  id: string;
  grade: GradeId;
  unitId: string;
  lessonId: string;
  level: Level;
  type: QuestionType;
  prompt: MathString;
  /** الخيار الأول في البيانات هو الإجابة الصحيحة، ويُخلط الترتيب عند العرض */
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  explanation: MathString;
}

export interface Misconception {
  id: string;
  title: string;
  fix: string;
}
