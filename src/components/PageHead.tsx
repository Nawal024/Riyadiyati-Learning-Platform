import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { Icon3D, type IconName } from './Icon3D';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** اسم أيقونة ثلاثية الأبعاد، أو عنصر مخصص مثل شارة رقم الوحدة */
  icon?: IconName | ReactNode;
  back?: { to: string; label: string };
  actions?: ReactNode;
}

export function PageHead({ title, subtitle, icon, back, actions }: Props) {
  return (
    <header className="page-head">
      {back && (
        <Link to={back.to} className="back-link">
          <span aria-hidden="true">→</span> {back.label}
        </Link>
      )}
      <div className="page-head-main">
        {typeof icon === 'string' ? <Icon3D name={icon as IconName} size={64} /> : icon}
        <div className="page-head-titles">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions && <div className="page-head-actions">{actions}</div>}
      </div>
    </header>
  );
}
