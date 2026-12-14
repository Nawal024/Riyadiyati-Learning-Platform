/**
 * عدّ الأصابع المرفوعة أمام الكاميرا في وضع الفصل.
 * يعتمد على MediaPipe Hand Landmarker، ويُحمَّل عند تشغيل الكاميرا فقط لتخفيف حجم التطبيق.
 * تتم المعالجة بالكامل على الجهاز، ولا تُرسل أي صورة إلى خادم.
 *
 * التصويت: ترفع كل طالبة يدها وتُظهر 1 أو 2 أو 3 أو 4 أصابع (دون الإبهام).
 */

const VERSION = '0.10.14';
const BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/vision_bundle.mjs`;
const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export interface Point {
  x: number;
  y: number;
}

export interface HandReading {
  fingers: number; // عدد الأصابع الظاهرة (0–4)
  landmarks: Point[];
  /** جهة اليد في المعاينة: 0 لليمين و1 لليسار */
  screenX: number;
}

export type Votes = [number, number, number, number];

export interface HandCounter {
  read(video: HTMLVideoElement): HandReading[];
  close(): void;
}

// أزواج (الطرف، المفصل الأوسط) لكل إصبع لتحديد ما إذا كان مرفوعًا
const FINGERS: [number, number][] = [
  [8, 6],
  [12, 10],
  [16, 14],
  [20, 18],
];

export function countFingers(lm: Point[]): number {
  // التحقق من أن اليد مرفوعة: المعصم أسفل قاعدة الأصابع
  if (lm[0].y < lm[9].y) return 0;
  return FINGERS.filter(([tip, pip]) => lm[tip].y < lm[pip].y - 0.02).length;
}

export async function createHandCounter(): Promise<HandCounter> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vision: any = await import(/* @vite-ignore */ BUNDLE_URL);
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_URL);
  const landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
    numHands: 12,
    minHandDetectionConfidence: 0.5,
  });

  let lastTime = -1;
  return {
    read(video) {
      if (video.readyState < 2) return [];
      const now = performance.now();
      if (now <= lastTime) return [];
      lastTime = now;
      const result = landmarker.detectForVideo(video, now);
      return (result.landmarks as Point[][]).map((lm) => ({
        fingers: countFingers(lm),
        landmarks: lm,
        screenX: 1 - lm[0].x,
      }));
    },
    close() {
      landmarker.close();
    },
  };
}

/** تجميع الأصوات: عدد الأيدي لكل عدد من الأصابع */
export function tally(readings: HandReading[]): Votes {
  const votes: Votes = [0, 0, 0, 0];
  for (const r of readings) if (r.fingers >= 1 && r.fingers <= 4) votes[r.fingers - 1]++;
  return votes;
}

/**
 * وضع النصين: تُقسم المعاينة إلى نصفين.
 * الفريق الأول في النصف الأيمن، والفريق الثاني في النصف الأيسر.
 * المعاينة معكوسة كالمرآة، فتظهر كل طالبة في جهة جلوسها الفعلية.
 */
export function tallyBySide(readings: HandReading[]): [Votes, Votes] {
  return [tally(readings.filter((r) => r.screenX >= 0.5)), tally(readings.filter((r) => r.screenX < 0.5))];
}
