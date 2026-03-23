import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]     = useState({ username: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await login(form);
    setLoading(false);
    if (res.success) {
      navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🧠</div>
          <h1>Welcome back</h1>
          <p>Sign in to your QuizEngine account</p>
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-control" type="text" required
              placeholder="Enter your username"
              value={form.username}
              onChange={e => setForm({...form, username: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-control" type="password" required
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? '⏳ Signing in...' : '→ Sign In'}
          </button>
        </form>
        <div className="auth-divider">Don't have an account? <Link to="/register" style={{color:'var(--primary2)'}}>Register</Link></div>
        <div style={{background:'rgba(99,102,241,0.08)',border:'1px solid rgba(99,102,241,0.2)',borderRadius:'var(--radius)',padding:'14px',fontSize:'13px',color:'var(--text3)'}}>
          <strong style={{color:'var(--text2)'}}>Demo credentials:</strong><br/>
          User: <code style={{color:'var(--primary2)'}}>alice</code> / <code style={{color:'var(--primary2)'}}>test123</code><br/>
          Admin: <code style={{color:'var(--warning)'}}>admin</code> / <code style={{color:'var(--warning)'}}>admin123</code>
        </div>
      </div>
    </div>
  );
}
