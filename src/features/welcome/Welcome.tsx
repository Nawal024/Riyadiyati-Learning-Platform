import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { SITE } from '../../config/site';
import { GRADES } from '../../data';
import type { GradeId } from '../../data/types';
import { progressStore, useProgress } from '../../lib/progress';
import { LogoMark } from '../../components/Logo';
import { Icon3D } from '../../components/Icon3D';
import { HeroScene } from './HeroScene';
import './welcome.css';

export function Welcome() {
  const existing = useProgress();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<GradeId>('g3');
  const [greeted, setGreeted] = useState<string | null>(null);

  const firstName = name.trim().split(/\s+/)[0] ?? '';

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName) return;
    progressStore.start(firstName, grade);
    setGreeted(firstName);
  }

  return (
    <div className="welcome">
      <HeroScene />

      <div className="welcome-panel">
        <AnimatePresence mode="wait">
          {!greeted ? (
            <motion.div
              key="form"
              className="welcome-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <div className="welcome-brand">
                <LogoMark size={72} />
                <div>
                  <h1>{SITE.name}</h1>
                  <p className="welcome-teacher">{SITE.teacher}</p>
                </div>
              </div>
              <p className="welcome-slogan">{SITE.slogan}</p>
              <h2 className="welcome-hello">أهلًا بكِ في عالم الرياضيات</h2>

              {existing && (
                <button type="button" className="btn btn-sky btn-block" onClick={() => navigate('/home')}>
                  أكملي رحلتك يا {existing.name} ←
                </button>
              )}

              <form onSubmit={start} className="stack">
                <label className="field">
                  <span>اكتبي اسمك كاملاً</span>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: ريم"
                    maxLength={20}
                    autoComplete="given-name"
                  />
                </label>

                <fieldset className="field">
                  <legend>صفك الدراسي</legend>
                  <div className="grade-pills">
                    {GRADES.map((g) => (
                      <button
                        type="button"
                        key={g.id}
                        className={`grade-pill ${grade === g.id ? 'active' : ''}`}
                        onClick={() => setGrade(g.id)}
                        aria-pressed={grade === g.id}
                      >
                        {g.title}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <button className="btn btn-primary btn-lg btn-block" disabled={!firstName}>
                  <Icon3D name="rocket" size={30} />
                  ابدئي رحلتك الرياضية
                </button>
              </form>
              <p className="privacy-note">
                <Icon3D name="lock" size={22} />
                تقدمك يُحفظ على جهازك فقط، ولا نطلب أي بيانات شخصية.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="greet"
              className="welcome-card welcome-greet"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            >
              <motion.div
                className="greet-emoji"
                animate={{ rotate: [0, -12, 12, -6, 0] }}
                transition={{ duration: 1.2, delay: 0.3 }}
              >
                <Icon3D name="mountain" size={120} />
              </motion.div>
              <h1>
                أهلًا بكِ يا <span className="greet-name">{greeted}</span>
              </h1>
              <p className="greet-question">مستعدة لتصبحي بطلة الرياضيات؟</p>
              <button className="btn btn-primary btn-lg btn-block" onClick={() => navigate('/home')}>
                نعم، يلا نبدأ الصعود!
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
