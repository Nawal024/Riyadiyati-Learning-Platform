import { Link } from 'react-router-dom';
import { SITE } from '../../config/site';
import { getGrade } from '../../data';
import { MISCONCEPTIONS } from '../../data/misconceptions';
import { fmt, pct } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { computeStats, earnedBadges, gradeMastery, topMisconceptions } from '../../lib/stats';
import { makeCode, todayNumber } from '../../lib/verifyCode';
import { LogoMark } from '../../components/Logo';
import { ProgressRing } from '../../components/ProgressRing';
import { Icon3D } from '../../components/Icon3D';
import hero from '../../assets/images/hero.webp';
import './achievements.css';

/** بطاقة إنجاز مهيأة للتصوير والإرسال للمعلمة */
export function AchievementCard() {
  const progress = useProgress()!;
  const grade = getGrade(progress.grade)!;
  const stats = computeStats(progress);
  const badges = earnedBadges(progress);
  const mastery = gradeMastery(progress, grade.id);
  // تجاوز التصنيف العام وعرض أول مفهوم رياضي محدد
  const topMis = topMisconceptions(progress, 5).find((m) => m.id !== 'calc-slip')?.id ?? null;
  const code = makeCode(progress.name, {
    grade: grade.id,
    answered: stats.answered,
    correct: stats.correct,
    mastery: Math.round(mastery),
    badges: badges.length,
    points: progress.points,
    topMisconception: topMis,
    day: todayNumber(),
  });
  const today = new Intl.DateTimeFormat('ar-SA', { dateStyle: 'long' }).format(new Date());

  return (
    <div className="card-screen">
      <div className="card-tools">
        <Link to="/achievements" className="btn btn-soft">→ رجوع</Link>
        <span className="muted small card-hint"><Icon3D name="camera" size={26} />صوّري الشاشة وأرسليها لمعلمتك</span>
      </div>

      <article className="ach-card" aria-label="بطاقة الإنجاز">
        <img src={hero} alt="" className="ach-card-bg" aria-hidden="true" />
        <header className="ach-card-head">
          <LogoMark size={46} />
          <div>
            <strong>{SITE.name}</strong>
            <small>{SITE.teacher}</small>
          </div>
        </header>

        <div className="ach-card-name">
          <span>بطاقة إنجاز</span>
          <h1>{progress.name}</h1>
          <p>{grade.title} • {today}</p>
        </div>

        <ProgressRing value={mastery} size={150} stroke={14} label="إتقان الصف" />

        <div className="ach-card-stats">
          <div><strong>{fmt(stats.answered)}</strong><span>سؤال</span></div>
          <div><strong>{pct(stats.accuracy)}</strong><span>دقة</span></div>
          <div><strong>{fmt(progress.points)}</strong><span>نقطة</span></div>
        </div>

        <div className="ach-card-badges">
          {badges.length ? badges.map((b) => (
            <span key={b.id} title={b.title}><Icon3D name={b.icon} size={44} /><small>{b.title}</small></span>
          )) : <p className="muted small">الشارات تظهر هنا بعد أول إنجاز</p>}
        </div>

        {topMis && (
          <p className="ach-card-focus"><Icon3D name="target" size={24} />أركّز على: {MISCONCEPTIONS[topMis]?.title}</p>
        )}

        <footer className="ach-card-code">
          <span>رمز التحقق</span>
          <strong dir="ltr">{code}</strong>
        </footer>
      </article>
    </div>
  );
}
