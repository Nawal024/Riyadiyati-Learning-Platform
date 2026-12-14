/**
 * رمز التحقق لبطاقة الإنجاز.
 * لعدم وجود خادم، ترسل الطالبة صورة البطاقة للمعلمة. يحمل الرمز ملخص النتائج
 * مع بصمة مرتبطة بالاسم، فأي تعديل على الأرقام في الصورة يُبطل الرمز في صفحة المعلمة.
 * ملاحظة: هذه حماية من التعديل العرضي وليست تشفيرًا قويًا.
 */
import { SITE } from '../config/site';
import { MISCONCEPTION_IDS } from '../data/misconceptions';
import type { GradeId } from '../data/types';

export interface CardPayload {
  grade: GradeId;
  answered: number;
  correct: number;
  mastery: number;
  badges: number;
  points: number;
  /** معرّف المفهوم الخاطئ الأكثر تكرارًا، أو null */
  topMisconception: string | null;
  /** عدد الأيام منذ 1 يناير 2026 */
  day: number;
}

const ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // استبعاد الحروف المتشابهة بصريًا لتجنب الالتباس
const BASE = ALPHABET.length;
const EPOCH = Date.UTC(2026, 0, 1);
const GRADE_CODES: GradeId[] = ['g1', 'g2', 'g3'];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function encodeNum(n: number, width: number): string {
  let out = '';
  let v = Math.max(0, Math.floor(n));
  for (let i = 0; i < width; i++) {
    out = ALPHABET[v % BASE] + out;
    v = Math.floor(v / BASE);
  }
  return out;
}

function decodeNum(s: string): number {
  return [...s].reduce((acc, ch) => {
    const d = ALPHABET.indexOf(ch);
    if (d < 0) throw new Error('حرف غير صالح');
    return acc * BASE + d;
  }, 0);
}

/** خلط الحروف بمفتاح مشتق من الاسم */
function scramble(body: string, key: number, reverse = false): string {
  return [...body]
    .map((ch, i) => {
      const shift = (key >>> (i % 24)) % BASE;
      const idx = ALPHABET.indexOf(ch);
      return ALPHABET[(idx + (reverse ? BASE - shift : shift)) % BASE];
    })
    .join('');
}

const normalizeName = (name: string) => name.trim().replace(/\s+/g, ' ');

export function todayNumber(): number {
  return Math.floor((Date.now() - EPOCH) / 86400000);
}

export function dayToDate(day: number): Date {
  return new Date(EPOCH + day * 86400000);
}

export function makeCode(name: string, p: CardPayload): string {
  const mis = p.topMisconception ? MISCONCEPTION_IDS.indexOf(p.topMisconception) + 1 : 0;
  const body =
    encodeNum(GRADE_CODES.indexOf(p.grade), 1) +
    encodeNum(p.answered, 3) +
    encodeNum(p.correct, 3) +
    encodeNum(p.mastery, 2) +
    encodeNum(p.badges, 1) +
    encodeNum(p.points, 3) +
    encodeNum(mis, 2) +
    encodeNum(p.day, 3);
  const key = hash(normalizeName(name) + SITE.verifySalt);
  const check = encodeNum(hash(body + normalizeName(name) + SITE.verifySalt), 3);
  const full = scramble(body, key) + check;
  return full.match(/.{1,5}/g)!.join('-');
}

export function readCode(name: string, code: string): CardPayload | null {
  try {
    const clean = code.toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (clean.length !== 21) return null;
    const key = hash(normalizeName(name) + SITE.verifySalt);
    const body = scramble(clean.slice(0, 18), key, true);
    const check = encodeNum(hash(body + normalizeName(name) + SITE.verifySalt), 3);
    if (check !== clean.slice(18)) return null;
    let i = 0;
    const take = (w: number) => decodeNum(body.slice(i, (i += w)));
    const grade = GRADE_CODES[take(1)];
    const payload: CardPayload = {
      grade,
      answered: take(3),
      correct: take(3),
      mastery: take(2),
      badges: take(1),
      points: take(3),
      topMisconception: null,
      day: 0,
    };
    const mis = take(2);
    payload.topMisconception = mis ? MISCONCEPTION_IDS[mis - 1] ?? null : null;
    payload.day = take(3);
    if (!grade || payload.correct > payload.answered) return null;
    return payload;
  } catch {
    return null;
  }
}
