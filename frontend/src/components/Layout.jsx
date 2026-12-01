import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const out = () => { logout(); navigate('/login'); };

  return (
    <>
      <header className="topbar">
        <Link to={homeFor(user.role)} className="brand">Storefront Ratings</Link>
        <nav>
          <NavLink to={homeFor(user.role)} end>{user.role === 'user' ? 'Stores' : 'Dashboard'}</NavLink>
          <NavLink to="/password">Change password</NavLink>
        </nav>
        <div className="who">
          <span>{user.name}</span>
          <button className="btn ghost" onClick={out}>Log out</button>
        </div>
      </header>
      <main className="page"><Outlet /></main>
    </>
  );
}
