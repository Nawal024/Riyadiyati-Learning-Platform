import { Link } from 'react-router-dom';
import { Icon3D } from './Icon3D';

export function NotFound() {
  return (
    <div className="card center stack" style={{ alignItems: 'center', padding: 'var(--space-7)' }}>
      <Icon3D name="magnifier" size={88} />
      <h1 style={{ fontSize: 24 }}>الصفحة غير موجودة</h1>
      <p className="muted">يمكن الرابط تغيّر. نرجع للرئيسية؟</p>
      <Link to="/home" className="btn btn-primary">الرئيسية</Link>
    </div>
  );
}
