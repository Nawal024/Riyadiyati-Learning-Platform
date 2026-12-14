import { SITE } from '../config/site';
import { Icon3D } from './Icon3D';

/** شعار المنصة: جبل بعلم وردي يرمز إلى القمة */
export function LogoMark({ size = 40 }: { size?: number }) {
  return <Icon3D name="mountain" size={size} className="logo-mark" />;
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo">
      <LogoMark size={compact ? 42 : 50} />
      <span className="logo-text">
        <strong>{SITE.name}</strong>
        {!compact && <small>{SITE.teacher}</small>}
      </span>
    </span>
  );
}
