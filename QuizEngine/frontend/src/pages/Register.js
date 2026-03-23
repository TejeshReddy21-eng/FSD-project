import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name:'', email:'', username:'', password:'', confirm:'', phone:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setError(''); setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.success) navigate('/dashboard');
    else setError(res.message);
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">✨</div>
          <h1>Create account</h1>
          <p>Join QuizEngine today</p>
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" required placeholder="Your full name"
              value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" required placeholder="you@email.com"
                value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-control" required placeholder="username"
                value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" required placeholder="Min 6 chars"
                value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-control" type="password" required
                value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input className="form-control" placeholder="10-digit phone"
              value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? '⏳ Creating account...' : '✓ Create Account'}
          </button>
        </form>
        <div className="auth-divider">Already have an account? <Link to="/login" style={{color:'var(--primary2)'}}>Sign in</Link></div>
      </div>
    </div>
  );
}
