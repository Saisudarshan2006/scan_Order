import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { FiTrendingUp, FiMenu, FiGrid, FiClock, FiUsers, FiLogOut } from 'react-icons/fi';
import './AdminHeader.css';

export default function AdminHeader() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin/dashboard', label: 'Overview', icon: <FiTrendingUp size={16} /> },
    { path: '/admin/menu', label: 'Menu Catalog', icon: <FiMenu size={16} /> },
    { path: '/admin/tables', label: 'Tables & QR', icon: <FiGrid size={16} /> },
    { path: '/admin/orders', label: 'Order History', icon: <FiClock size={16} /> },
    { path: '/admin/staff', label: 'Staff Team', icon: <FiUsers size={16} /> },
  ];

  return (
    <header className="admin-header">
      <div className="admin-header-brand">
        <div className="admin-logo">⚙️</div>
        <div>
          <h1 className="admin-brand-title">SmartDine Admin</h1>
          <span className="admin-subtitle">Restaurant Control Center</span>
        </div>
      </div>

      <nav className="admin-nav">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-item ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-header-actions">
        <div className={`ws-indicator ${connected ? 'connected' : 'disconnected'}`}>
          <span className="ws-dot" />
          {connected ? 'Live' : 'Offline'}
        </div>
        <div className="admin-user-profile">
          <span className="admin-user-name">{user?.name || 'Admin'}</span>
          <button className="admin-logout-btn" onClick={handleLogout} title="Logout">
            <FiLogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
