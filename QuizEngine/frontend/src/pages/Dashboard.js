import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getQuizzes, getMyResults } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getQuizzes(), getMyResults()])
      .then(([qRes, rRes]) => { setQuizzes(qRes.data); setResults(rRes.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const passedCount = results.filter(r => r.is_passed).length;

  if (loading) return <div><div className="spinner"/></div>;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <a className="navbar-brand" href="/dashboard">
            <div className="brand-icon">🧠</div>
            QuizEngine
          </a>
          <div className="navbar-nav">
            <a className="nav-link active" href="/dashboard">Home</a>
            <a className="nav-link" href="/history">My History</a>
            <span style={{color:'var(--text3)',fontSize:'14px',padding:'0 8px'}}>|</span>
            <span style={{color:'var(--text2)',fontSize:'14px',padding:'0 8px'}}>👤 {user?.username}</span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="dash-header">
          <h1>Hello, {user?.full_name?.split(' ')[0]} 👋</h1>
          <p>Pick a quiz and test your knowledge</p>
        </div>

        {/* Stats */}
        <div className="stats-grid mb-2">
          <div className="stat-card">
            <div className="stat-num" style={{color:'var(--primary2)'}}>{quizzes.length}</div>
            <div className="stat-lbl">Available Quizzes</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{color:'var(--text)'}}>{results.length}</div>
            <div className="stat-lbl">Attempts</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{color:'var(--success)'}}>{passedCount}</div>
            <div className="stat-lbl">Passed</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{color:'var(--warning)'}}>
              {results.filter(r => r.certificate_no).length}
            </div>
            <div className="stat-lbl">Certificates</div>
          </div>
        </div>

        {/* Quizzes */}
        <h2 style={{fontSize:'20px',fontWeight:'700',margin:'32px 0 20px'}}>Available Quizzes</h2>
        {quizzes.length === 0
          ? <div className="alert alert-info">No quizzes available yet.</div>
          : <div className="quiz-card-grid">
              {quizzes.map(q => (
                <div key={q.id} className="quiz-card-item">
                  <div className="quiz-icon-wrap">📝</div>
                  <h3 style={{fontSize:'17px',fontWeight:'700',marginBottom:'8px'}}>{q.title}</h3>
                  <p style={{color:'var(--text3)',fontSize:'14px',lineHeight:'1.5',marginBottom:'12px'}}>
                    {q.description}
                  </p>
                  <div className="quiz-meta">
                    <span className="quiz-meta-item">⏱ {q.duration_min} min</span>
                    <span className="quiz-meta-item">📋 {q.question_count} questions</span>
                    <span className="quiz-meta-item">🎯 Pass: {q.pass_percentage}%</span>
                  </div>
                  <button
                    className="btn btn-primary btn-block mt-2"
                    onClick={() => {
                      if (window.confirm(`Start "${q.title}"? You have ${q.duration_min} minutes.`))
                        navigate(`/quiz/${q.id}`);
                    }}>
                    Start Quiz →
                  </button>
                </div>
              ))}
            </div>
        }
      </div>
    </>
  );
}
