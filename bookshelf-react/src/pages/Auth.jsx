import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/api';

export default function Auth() {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regRole, setRegRole] = useState('user');

  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  async function handleLogin(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.login({ email: loginEmail.trim(), password: loginPass });
      const user = res.user || res;
      const token = res.token || res.access_token || null;
      login(user, token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.register({ name: regName.trim(), email: regEmail.trim(), password: regPass, role: regRole });
      toast('Account created! Please sign in.', 'success');
      setLoginEmail(regEmail);
      setTab('login');
    } catch (err) {
      setError(err.message || 'Registration failed. Try a different email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <div className="auth-logo">📚</div>
          <h1>BookShelf Manager</h1>
          <p>Your personal book library</p>
        </div>
        <div className="auth-body">
          <div className="auth-tabs">
            <div className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>Sign In</div>
            <div className={`auth-tab${tab === 'register' ? ' active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>Register</div>
          </div>

          {error && <div className="alert alert-error mb-4">⚠️ {error}</div>}

          {tab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email <span className="req">*</span></label>
                <input type="email" className="form-control" placeholder="you@example.com"
                  value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password <span className="req">*</span></label>
                <input type="password" className="form-control" placeholder="••••••••"
                  value={loginPass} onChange={e => setLoginPass(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? '⏳ Signing in…' : '🔓 Sign In'}
              </button>
              <p className="text-center text-muted mt-3" style={{ fontSize: '.83rem' }}>
                No account? <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setTab('register')}>Register here</span>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label">Full Name <span className="req">*</span></label>
                <input type="text" className="form-control" placeholder="John Doe"
                  value={regName} onChange={e => setRegName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="req">*</span></label>
                <input type="email" className="form-control" placeholder="you@example.com"
                  value={regEmail} onChange={e => setRegEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password <span className="req">*</span></label>
                <input type="password" className="form-control" placeholder="Min. 6 characters"
                  value={regPass} onChange={e => setRegPass(e.target.value)} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Role <span className="req">*</span></label>
                <select className="form-control" value={regRole} onChange={e => setRegRole(e.target.value)}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? '⏳ Creating…' : '✅ Create Account'}
              </button>
              <p className="text-center text-muted mt-3" style={{ fontSize: '.83rem' }}>
                Have an account? <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setTab('login')}>Sign in</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
