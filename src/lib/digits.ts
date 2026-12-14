import { SITE } from '../config/site';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** تحويل الأرقام إلى العربية أو اللاتينية وفق إعداد المنصة */
export function fmt(value: string | number): string {
  const text = String(value);
  if (SITE.digits === 'western') return text;
  return text
    .replace(/(\d)\.(\d)/g, '$1٫$2') // تحويل الفاصلة العشرية بين الأرقام فقط، دون نقطة نهاية الجملة
    .replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)]);
}

/** تنسيق نسبة مئوية للعرض */
export function pct(value: number): string {
  return `${fmt(Math.round(value))}٪`;
}

/** تنسيق الوقت بصيغة دقائق:ثواني */
export function clock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = String(totalSeconds % 60).padStart(2, '0');
  return fmt(`${m}:${s}`);
}
