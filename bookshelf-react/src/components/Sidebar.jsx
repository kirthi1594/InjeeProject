import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../api/api';

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/auth');
  }

  if (!user) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">📚</span>
        <div>
          <div className="brand-text">BookShelf</div>
          <div className="brand-sub">Manager</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section">Main</span>
        <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">🏠</span> Dashboard
        </NavLink>
        <NavLink to="/books" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">📚</span> Browse Books
        </NavLink>

        {isAdmin ? (
          <>
            <span className="nav-section">Admin</span>
            <NavLink to="/books/new" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">➕</span> Add Book
            </NavLink>
            <NavLink to="/borrows" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">📋</span> Borrow Manager
            </NavLink>
          </>
        ) : (
          <>
            <span className="nav-section">My Account</span>
            <NavLink to="/my-borrows" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">📖</span> My Borrows
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar">{initials(user.name || user.email)}</div>
          <div>
            <div className="user-name-s">{user.name || 'User'}</div>
            <div className="user-role-s">{user.role}</div>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>🚪 Sign Out</button>
      </div>
    </aside>
  );
}
