import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../../config/site';
import { getGrade } from '../../data';
import { MISCONCEPTIONS } from '../../data/misconceptions';
import { fmt, pct } from '../../lib/digits';
import { dayToDate, readCode, type CardPayload } from '../../lib/verifyCode';
import { LogoMark } from '../../components/Logo';
import { Icon3D, type IconName } from '../../components/Icon3D';
import { teacherLock, teacherStore, useClassEntries } from './teacherStore';
import './teacher.css';

const dateFmt = new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium' });
const accuracy = (p: CardPayload) => (p.answered ? (p.correct / p.answered) * 100 : 0);

function exportCsv(rows: ReturnType<typeof teacherStore.get>) {
  const head = ['الاسم', 'الصف', 'عدد الأسئلة', 'الصحيحة', 'الدقة %', 'الإتقان %', 'النقاط', 'الشارات', 'أكثر خطأ', 'تاريخ البطاقة'];
  const lines = rows.map(({ name, payload: p }) => [
    name,
    getGrade(p.grade)?.title ?? '',
    p.answered,
    p.correct,
    Math.round(accuracy(p)),
    p.mastery,
    p.points,
    p.badges,
    p.topMisconception ? MISCONCEPTIONS[p.topMisconception]?.title ?? '' : '',
    dayToDate(p.day).toISOString().slice(0, 10),
  ]);
  const csv = [head, ...lines].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'نتائج-الطالبات.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

export function Teacher() {
  const [unlocked, setUnlocked] = useState(teacherLock.isUnlocked());
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const entries = useClassEntries();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [checked, setChecked] = useState<CardPayload | null | 'invalid'>(null);
  const [board, setBoard] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!unlocked) {
    return (
      <div className="teacher-gate">
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === SITE.teacherPin) {
              teacherLock.unlock();
              setUnlocked(true);
            } else setPinError(true);
          }}
        >
          <LogoMark size={56} />
          <h1>صفحة المعلمة</h1>
          <p className="muted">{SITE.teacher}</p>
          <input
            className="input center"
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => { setPin(e.target.value); setPinError(false); }}
            placeholder="رمز الدخول"
            aria-label="رمز الدخول"
          />
          {pinError && <p className="small" style={{ color: 'var(--danger)' }}>الرمز غير صحيح</p>}
          <button className="btn btn-primary btn-block">دخول</button>
          <Link to="/" className="btn btn-ghost">رجوع للمنصة</Link>
        </form>
      </div>
    );
  }

  const sorted = [...entries].sort((a, b) => b.payload.points - a.payload.points);
  const misTotals: Record<string, number> = {};
  for (const e of entries) {
    const id = e.payload.topMisconception;
    if (id) misTotals[id] = (misTotals[id] ?? 0) + 1;
  }
  const topMis = Object.entries(misTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const avgAccuracy = entries.length ? entries.reduce((s, e) => s + accuracy(e.payload), 0) / entries.length : 0;
  const avgMastery = entries.length ? entries.reduce((s, e) => s + e.payload.mastery, 0) / entries.length : 0;

  if (board) {
    return (
      <div className="leader-board">
        <button className="btn btn-soft" onClick={() => setBoard(false)}>→ رجوع</button>
        <Icon3D name="trophy" size={120} />
        <h1>لوحة المتصدرات</h1>
        <p className="muted">{SITE.name} • {SITE.teacher}</p>
        <ol className="leaders">
          {sorted.slice(0, 10).map((e, i) => (
            <li key={e.id} className={i < 3 ? `top top-${i + 1}` : ''}>
              <span className="rank">{i < 3 ? <Icon3D name={(['trophy', 'medal', 'medal-star'] as IconName[])[i]} size={40} /> : fmt(i + 1)}</span>
              <span className="leader-name">{e.name}</span>
              <span className="leader-pts">{fmt(e.payload.points)} <Icon3D name="gem" size={28} /></span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="teacher">
      <header className="teacher-head">
        <LogoMark size={48} />
        <div>
          <h1>صفحة المعلمة</h1>
          <p className="muted">{SITE.teacher} • {SITE.name}</p>
        </div>
        <Link to="/classroom" className="btn btn-primary"><Icon3D name="hand" size={30} />وضع الفصل</Link>
        <Link to="/" className="btn btn-ghost">المنصة</Link>
      </header>

      <section className="card stack">
        <h2 className="section-title"><Icon3D name="clipboard" size={36} />التحقق من بطاقة إنجاز</h2>
        <p className="muted small">اكتبي اسم الطالبة كما يظهر في البطاقة، ورمز التحقق من أسفلها.</p>
        <form
          className="verify-form"
          onSubmit={(e) => {
            e.preventDefault();
            setChecked(readCode(name, code) ?? 'invalid');
          }}
        >
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الطالبة" />
          <input
            className="input code-input"
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="XXXXX-XXXXX-XXXXX-XXXXX-X"
          />
          <button className="btn btn-sky">تحقق</button>
        </form>
        {checked === 'invalid' && (
          <div className="note note-pink"><Icon3D name="lock" size={24} /> الرمز لا يطابق الاسم. تأكدي من كتابة الاسم والرمز بدقة، أو أن البطاقة لم تُعدّل.</div>
        )}
        {checked && checked !== 'invalid' && (
          <div className="note note-green stack">
            <strong>✓ البطاقة أصلية — {name}</strong>
            <div className="verify-grid">
              <span>الصف: {getGrade(checked.grade)?.title}</span>
              <span>الأسئلة: {fmt(checked.answered)}</span>
              <span>الدقة: {pct(accuracy(checked))}</span>
              <span>الإتقان: {pct(checked.mastery)}</span>
              <span>النقاط: {fmt(checked.points)}</span>
              <span>الشارات: {fmt(checked.badges)}</span>
              <span>تاريخ البطاقة: {dateFmt.format(dayToDate(checked.day))}</span>
              {checked.topMisconception && <span>أكثر خطأ: {MISCONCEPTIONS[checked.topMisconception]?.title}</span>}
            </div>
            <button
              className="btn btn-primary"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                teacherStore.add(name.trim(), checked);
                setName('');
                setCode('');
                setChecked(null);
              }}
            >
              أضيفي إلى سجل الفصل
            </button>
          </div>
        )}
      </section>

      <section className="teacher-summary">
        <div className="card stat"><strong>{fmt(entries.length)}</strong><span>طالبة في السجل</span></div>
        <div className="card stat"><strong>{pct(avgAccuracy)}</strong><span>متوسط الدقة</span></div>
        <div className="card stat"><strong>{pct(avgMastery)}</strong><span>متوسط الإتقان</span></div>
      </section>

      <section className="card stack">
        <h2 className="section-title"><Icon3D name="magnifier" size={36} />أكثر المفاهيم التي أخفقت فيها الطالبات</h2>
        {topMis.length ? (
          topMis.map(([id, count]) => (
            <div key={id} className="mis-row">
              <div>
                <strong>{MISCONCEPTIONS[id]?.title}</strong>
                <p className="small muted">{MISCONCEPTIONS[id]?.fix}</p>
              </div>
              <span className="chip chip-pink">{fmt(count)} طالبات</span>
            </div>
          ))
        ) : (
          <p className="muted">تظهر هنا بعد إضافة بطاقات الطالبات للسجل.</p>
        )}
      </section>

      <section className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="section-title"><Icon3D name="books" size={36} />سجل الفصل</h2>
          <div className="row">
            <button className="btn btn-soft" onClick={() => setBoard(true)} disabled={!entries.length}><Icon3D name="trophy" size={26} />لوحة المتصدرات</button>
            <button className="btn btn-soft" onClick={() => exportCsv(sorted)} disabled={!entries.length}><Icon3D name="clipboard" size={26} />تصدير Excel</button>
          </div>
        </div>
        {entries.length ? (
          <div className="table-wrap">
            <table className="class-table">
              <thead>
                <tr>
                  <th>الاسم</th><th>الصف</th><th>الأسئلة</th><th>الدقة</th><th>الإتقان</th><th>النقاط</th><th>أكثر خطأ</th><th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.name}</strong></td>
                    <td>{getGrade(e.payload.grade)?.short}</td>
                    <td>{fmt(e.payload.answered)}</td>
                    <td>{pct(accuracy(e.payload))}</td>
                    <td>{pct(e.payload.mastery)}</td>
                    <td>{fmt(e.payload.points)}</td>
                    <td className="small">{e.payload.topMisconception ? MISCONCEPTIONS[e.payload.topMisconception]?.title : '—'}</td>
                    <td><button className="btn-ghost small" onClick={() => teacherStore.remove(e.id)} aria-label="حذف">✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">السجل فارغ. تحققي من أول بطاقة وأضيفيها.</p>
        )}
        {entries.length > 0 && (
          !confirmClear ? (
            <button className="btn btn-ghost small" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirmClear(true)}>مسح السجل كاملًا</button>
          ) : (
            <div className="row">
              <span className="small">متأكدة من مسح كل السجل؟</span>
              <button className="btn btn-primary" onClick={() => { teacherStore.clear(); setConfirmClear(false); }}>نعم، امسحي</button>
              <button className="btn btn-soft" onClick={() => setConfirmClear(false)}>إلغاء</button>
            </div>
          )
        )}
      </section>
    </div>
  );
}
