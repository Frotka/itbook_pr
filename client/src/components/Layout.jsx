import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.js';
import logo from '../assets/logo.svg';
import { Icon } from './Icon.jsx';

export function Layout() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  return (
    <div className="layout">
      <header className="header">
        <img className="header__logo" src={logo} alt="ITBook" width="34" height="34" />
        <span className="header__title">ITBook — бронирование аудиторий ИТ ХАБ</span>
        <span className="header__user">{user?.email} ({user?.role})</span>
        <button className="header__logout" onClick={() => { logout(); navigate('/login'); }}>
          <Icon name="logout" />Выйти
        </button>
      </header>
      <div className="layout__body">
        <nav className="sidebar">
          <Link to="/"><Icon name="rooms" />Комнаты</Link>
          <Link to="/my"><Icon name="bookings" />Мои брони</Link>
          {user?.role === 'admin' && (
            <>
              <Link to="/admin/rooms"><Icon name="admin" />Админ: комнаты</Link>
              <Link to="/admin/bookings"><Icon name="admin" />Админ: брони</Link>
            </>
          )}
        </nav>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}