import { Link } from 'react-router-dom';
import { fmt } from '../../lib/digits';
import { useProgress } from '../../lib/progress';
import { PageHead } from '../../components/PageHead';
import { Icon3D, type IconName } from '../../components/Icon3D';
import './games.css';

export function GamesHub() {
  const p = useProgress()!;
  const games: { to: string; icon: IconName; title: string; desc: string; tone: string }[] = [
    { to: '/games/match', icon: 'magnet', title: 'طابقي القانون مع المثال', desc: `أفضل نتيجة: ${fmt(p.best.match)}`, tone: 'tone-sky' },
    { to: '/games/race', icon: 'rocket', title: 'سباق العمليات', desc: `سابقي الشبح للقمة • أفضل نتيجة: ${fmt(p.best.race)}`, tone: 'tone-pink' },
    { to: '/games/wheel', icon: 'ferris', title: 'عجلة القوانين', desc: `دوّري واختاري القانون الصحيح • أفضل نتيجة: ${fmt(p.best.wheel)}`, tone: 'tone-mix' },
  ];
  return (
    <>
      <PageHead icon="gamepad" title="ألعاب الرياضيات" subtitle="تعلّم بطريقة ممتعة، والنقاط تنضاف لرصيدك." />
      <div className="grid-cards">
        {games.map((g) => (
          <Link key={g.to} to={g.to} className={`section-card ${g.tone}`}>
            <Icon3D name={g.icon} size={68} />
            <h3>{g.title}</h3>
            <p>{g.desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
