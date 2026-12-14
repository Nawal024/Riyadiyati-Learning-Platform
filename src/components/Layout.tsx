import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProgress } from '../lib/progress';
import { fmt } from '../lib/digits';
import { Logo } from './Logo';
import { Icon3D, type IconName } from './Icon3D';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/home', label: 'الرئيسية', icon: 'mountain' },
  { to: '/library', label: 'القوانين', icon: 'books' },
  { to: '/nafs', label: 'نافس', icon: 'trophy' },
  { to: '/games', label: 'الألعاب', icon: 'gamepad' },
  { to: '/achievements', label: 'إنجازاتي', icon: 'medal-star' },
];

export function Layout() {
  const progress = useProgress();
  const location = useLocation();

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/home" aria-label="الصفحة الرئيسية">
            <Logo compact />
          </NavLink>
          <nav className="nav-desktop" aria-label="القائمة الرئيسية">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="nav-link">
                <Icon3D name={item.icon} size={26} />
                {item.label}
              </NavLink>
            ))}
          </nav>
          {progress && (
            <NavLink to="/achievements" className="points-pill" aria-label="نقاطي">
              <Icon3D name="gem" size={24} />
              {fmt(progress.points)}
            </NavLink>
          )}
        </div>
      </header>

      {/* حركة دخول خفيفة فقط؛ لا تُستخدم حركة خروج حتى لا يتأخر ظهور الصفحة التالية */}
      <motion.main
        key={location.pathname}
        className="container"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Outlet />
      </motion.main>

      <nav className="nav-mobile" aria-label="القائمة السفلية">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className="nav-mobile-link">
            <Icon3D name={item.icon} size={30} className="nav-icon" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
