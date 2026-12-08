import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const links = token && role !== 'agent' ? [['/book', 'Book a parcel'], ['/my-parcels', 'My parcels']] : [];
  if (token && role === 'agent') links.push(['/agent', 'Agent panel']);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">↗</span>SwiftParcel</Link>
        <nav aria-label="Main navigation">
          {links.map(([to, label]) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>)}
          {token && <button className="secondary compact" onClick={() => { logout(); navigate('/'); }}>Sign out</button>}
        </nav>
      </div>
    </header>
  );
}