import { useEffect, useRef, useState } from 'react';
import { createHandCounter, type HandCounter, type HandReading } from '../../lib/handVote';
import { fmt } from '../../lib/digits';
import { TEAMS } from './modes';
import { Icon3D } from '../../components/Icon3D';

type Status = 'off' | 'loading' | 'on' | 'error';

interface Props {
  /** رسم خط المنتصف وتلوين قراءات اليدين حسب الفريق في وضع النصين */
  split: boolean;
  /** يُستدعى بقراءات اليدين عدة مرات في الثانية */
  onReadings: (readings: HandReading[]) => void;
}

const SIDE_COLORS = ['#0ea5e9', '#ff4f9a']; // ألوان الفريقين حسب جهة المعاينة

/** معاينة الكاميرا مع نقاط اليدين وعدد الأصابع المكتشف */
export function CameraVotes({ split, onReadings }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const counterRef = useRef<HandCounter | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onReadingsRef = useRef(onReadings);
  onReadingsRef.current = onReadings;
  const [status, setStatus] = useState<Status>('off');
  const [hands, setHands] = useState(0);

  async function start() {
    setStatus('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current!.srcObject = stream;
      await videoRef.current!.play();
      counterRef.current = await createHandCounter();
      setStatus('on');
    } catch (err) {
      console.error(err);
      stop();
      setStatus('error');
    }
  }

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    counterRef.current?.close();
    counterRef.current = null;
    setStatus('off');
  }

  useEffect(() => stop, []);

  // حلقة قراءة الإطارات والرسم بمعدل 12 إطارًا في الثانية تقريبًا
  useEffect(() => {
    if (status !== 'on') return;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 80) return;
      last = t;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const counter = counterRef.current;
      if (!video || !canvas || !counter) return;
      const readings = counter.read(video);
      setHands(readings.length);
      onReadingsRef.current(readings);
      draw(canvas, video, readings, split);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, split]);

  return (
    <div className="camera">
      <div className="camera-view" hidden={status !== 'on' && status !== 'loading'}>
        <video ref={videoRef} playsInline muted />
        <canvas ref={canvasRef} />
        {split && status === 'on' && (
          <>
            <span className="camera-divider" aria-hidden="true" />
            <span className="camera-side side-right">{TEAMS[0].name}</span>
            <span className="camera-side side-left">{TEAMS[1].name}</span>
          </>
        )}
        {status === 'on' && <span className="camera-badge"><Icon3D name="hand" size={20} />{fmt(hands)} يد</span>}
        {status === 'loading' && <span className="camera-badge">جاري تجهيز الكاميرا…</span>}
      </div>
      {status === 'off' && (
        <button className="btn btn-sky btn-block" onClick={start}><Icon3D name="camera" size={30} />شغّلي الكاميرا للتصويت بالأصابع</button>
      )}
      {status === 'on' && (
        <button className="btn btn-ghost btn-block" onClick={stop}>إيقاف الكاميرا</button>
      )}
      {status === 'error' && (
        <div className="note note-pink small">
          ما قدرنا نشغّل الكاميرا أو نحمّل نموذج اليد. تأكدي من السماح للكاميرا ومن الاتصال بالإنترنت،
          أو سجّلي الأصوات يدويًا بأزرار + و −.
          <button className="btn btn-soft" style={{ marginTop: 8 }} onClick={start}>إعادة المحاولة</button>
        </div>
      )}
    </div>
  );
}

/** رسم نقاط اليدين وإظهار عدد الأصابع فوق كل يد */
function draw(canvas: HTMLCanvasElement, video: HTMLVideoElement, readings: HandReading[], split: boolean) {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const scale = canvas.width / 960;

  for (const r of readings) {
    const color = split ? SIDE_COLORS[r.screenX >= 0.5 ? 0 : 1] : SIDE_COLORS[1];
    ctx.fillStyle = color;
    for (const p of r.landmarks) {
      ctx.beginPath();
      ctx.arc(p.x * canvas.width, p.y * canvas.height, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    if (r.fingers === 0) continue;
    const w = r.landmarks[0];
    ctx.save();
    // عكس النص داخل المعاينة المعكوسة ليُقرأ في اتجاهه الصحيح
    ctx.translate(w.x * canvas.width, w.y * canvas.height + 34 * scale);
    ctx.scale(-1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, 26 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#12304d';
    ctx.font = `bold ${30 * scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmt(r.fingers), 0, 2 * scale);
    ctx.restore();
  }
}
