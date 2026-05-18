import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="logo">IQ</div>
        <div>
          <h2>PerformanceIQ</h2>
          <span>AI Employee Analytics</span>
        </div>
      </div>

      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          <span className="icon">📊</span>
          <span>Dashboard</span>
        </Link>
        <Link to="/employees" className={`nav-link ${location.pathname === '/employees' ? 'active' : ''}`}>
          <span className="icon">👥</span>
          <span>Employee List</span>
        </Link>
        <Link to="/add-employee" className={`nav-link ${location.pathname === '/add-employee' ? 'active' : ''}`}>
          <span className="icon">➕</span>
          <span>Add Employee</span>
        </Link>
        <Link to="/ai-recommendations" className={`nav-link ${location.pathname === '/ai-recommendations' ? 'active' : ''}`}>
          <span className="icon">🧠</span>
          <span>AI Recommendations</span>
        </Link>
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.role === 'admin' ? 'Administrator' : 'HR User'}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
