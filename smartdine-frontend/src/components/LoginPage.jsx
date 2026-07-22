import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './LoginPage.css';

export default function LoginPage({ role, icon, title, subtitle, redirectPath, accentColor }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userRole = await login(email, password);
      if (userRole !== role) {
        toast.error(`Access denied. This login is for ${role.toLowerCase()}s only.`);
        return;
      }
      toast.success(`Welcome back! 👋`);
      navigate(redirectPath);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ '--accent': accentColor }}>
      <div className="login-bg">
        <div className="login-blob blob1" />
        <div className="login-blob blob2" />
      </div>

      <div className="login-card card-glass animate-fade-in">
        <div className="login-icon-wrap" style={{ background: `${accentColor}20`, color: accentColor }}>
          <span style={{ fontSize: 40 }}>{icon}</span>
        </div>

        <div className="login-brand">
          <h1>SmartDine</h1>
          <p className="login-subtitle">{subtitle}</p>
        </div>

        <h2 className="login-title">{title}</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-wrapper">
              <FiMail className="input-icon" size={16} />
              <input
                className="form-control"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '42px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <FiLock className="input-icon" size={16} />
              <input
                className="form-control"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '42px', paddingRight: '42px' }}
              />
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
            style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)` }}
          >
            {loading ? (
              <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: 'white' }} /> Signing in...</>
            ) : (
              `Sign In as ${role.charAt(0) + role.slice(1).toLowerCase()}`
            )}
          </button>
        </form>

        <div className="login-hint">
          <div className="hint-card">
            <strong>🔑 Demo Credentials</strong>
            <p>Email: <code>{role.toLowerCase()}@smartdine.com</code></p>
            <p>Password: <code>{role.toLowerCase()}123</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
