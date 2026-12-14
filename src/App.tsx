import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useProgress } from './lib/progress';
import { Layout } from './components/Layout';
import { NotFound } from './components/NotFound';
import { Welcome } from './features/welcome/Welcome';
import { Home } from './features/home/Home';
import { LibraryIndex } from './features/library/LibraryIndex';
import { UnitPage } from './features/library/UnitPage';
import { LessonPage } from './features/library/LessonPage';
import { PrintUnit } from './features/library/PrintUnit';
import { NafsHub } from './features/nafs/NafsHub';
import { NafsPlay } from './features/nafs/NafsPlay';
import { BrainHub } from './features/brain/BrainHub';
import { MinuteChallenge } from './features/brain/MinuteChallenge';
import { SpotError } from './features/brain/SpotError';
import { Puzzles } from './features/brain/Puzzles';
import { GamesHub } from './features/games/GamesHub';
import { MatchGame } from './features/games/MatchGame';
import { RaceGame } from './features/games/RaceGame';
import { WheelGame } from './features/games/WheelGame';
import { Achievements } from './features/achievements/Achievements';
import { AchievementCard } from './features/achievements/AchievementCard';
import { Classroom } from './features/classroom/Classroom';
import { Teacher } from './features/teacher/Teacher';
import { teacherLock } from './features/teacher/teacherStore';

/** تتطلب صفحات الطالبة إدخال الاسم قبل الوصول إليها. */
function RequireStudent({ children }: { children: ReactNode }) {
  const progress = useProgress();
  return progress ? <>{children}</> : <Navigate to="/" replace />;
}

/** يتطلب وضع الفصل تسجيل دخول المعلمة. */
function RequireTeacher({ children }: { children: ReactNode }) {
  return teacherLock.isUnlocked() ? <>{children}</> : <Navigate to="/teacher" replace />;
}

/**
 * مسارات التطبيق.
 * تبدأ مسارات الطالبات من `#/`، وتقع صفحة المعلمة على المسار `#/teacher`.
 * يُستخدم HashRouter ليعمل التطبيق من ملف واحد أو على أي استضافة ثابتة دون إعدادات خادم.
 */
export function App() {
  return (
    <HashRouter>
      <Routes>
        {/* مسارات بملء الشاشة خارج الهيكل العام */}
        <Route path="/" element={<Welcome />} />
        <Route path="/classroom" element={<RequireTeacher><Classroom /></RequireTeacher>} />
        <Route path="/teacher" element={<Teacher />} />
        <Route path="/print/:gradeId/:unitId" element={<PrintUnit />} />
        <Route path="/card" element={<RequireStudent><AchievementCard /></RequireStudent>} />

        {/* مسارات الطالبات ضمن الهيكل العام */}
        <Route element={<RequireStudent><Layout /></RequireStudent>}>
          <Route path="/home" element={<Home />} />
          <Route path="/library" element={<LibraryIndex />} />
          <Route path="/library/:gradeId/:unitId" element={<UnitPage />} />
          <Route path="/library/:gradeId/:unitId/:lessonId" element={<LessonPage />} />
          <Route path="/nafs" element={<NafsHub />} />
          <Route path="/nafs/play" element={<NafsPlay />} />
          <Route path="/brain" element={<BrainHub />} />
          <Route path="/brain/minute" element={<MinuteChallenge />} />
          <Route path="/brain/spot" element={<SpotError />} />
          <Route path="/brain/puzzles" element={<Puzzles />} />
          <Route path="/games" element={<GamesHub />} />
          <Route path="/games/match" element={<MatchGame />} />
          <Route path="/games/race" element={<RaceGame />} />
          <Route path="/games/wheel" element={<WheelGame />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
