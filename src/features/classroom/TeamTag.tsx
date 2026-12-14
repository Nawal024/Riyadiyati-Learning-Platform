import { TEAMS } from './modes';

/** اسم الفريق مع مؤشر بلونه */
export function TeamTag({ team }: { team: number }) {
  return (
    <span className="team-tag">
      <span className={`team-dot ${TEAMS[team].dot}`} />
      {TEAMS[team].name}
    </span>
  );
}
