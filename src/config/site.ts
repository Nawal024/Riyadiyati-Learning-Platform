/** يقرأ متغير بيئة إلزاميًا من ملف ‎.env.local (انظر ‎.env.example). */
function requiredEnv(key: 'VITE_TEACHER_PIN' | 'VITE_VERIFY_SALT'): string {
  const value = import.meta.env[key];
  if (!value) throw new Error(`Missing ${key}: copy .env.example to .env.local and set its value.`);
  return value;
}

/**
 * الإعدادات العامة للمنصة.
 * تُدار هذه القيم من هذا الملف فقط بدل تكرارها داخل المكونات.
 */
export const SITE = {
  name: 'رياضياتي نحو القمة',
  slogan: 'قوانين أفهمها، مهارات أتقنها، ونافس أحقق فيها التميز.',
  teacher: 'أ. غاية الزبيدي',

  /**
   * طريقة عرض الأرقام:
   *  'arabic'  → ٠١٢٣٤٥٦٧٨٩
   *  'western' → 0123456789
   * يُكتب المحتوى دائمًا بالأرقام 0-9 ويُحوَّل عند العرض.
   */
  digits: 'arabic' as 'arabic' | 'western',

  /** رمز دخول المعلمة (VITE_TEACHER_PIN) */
  teacherPin: requiredEnv('VITE_TEACHER_PIN'),

  /** مفتاح توقيع رمز التحقق في بطاقة الإنجاز (VITE_VERIFY_SALT) */
  verifySalt: requiredEnv('VITE_VERIFY_SALT'),

  /** نقاط الإجابة الصحيحة حسب مستوى الصعوبة */
  points: { 1: 10, 2: 15, 3: 25 } as Record<1 | 2 | 3, number>,
} as const;
