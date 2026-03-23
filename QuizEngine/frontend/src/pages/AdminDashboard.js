import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getAllQuizzes, getAllResults, createQuiz, updateQuiz,
  deleteQuiz, getQuestions, addQuestion, deleteQuestion
} from '../services/api';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('quizzes');
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);
  const [showAddQ, setShowAddQ] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Forms
  const [quizForm, setQuizForm] = useState({ title: '', description: '', duration_min: 10, pass_percentage: 60 });
  const [qForm, setQForm] = useState({ question_text: '', options: ['', '', '', ''], correct_index: 0 });

  useEffect(() => {
    if (user?.role !== 'admin') { navigate('/dashboard'); return; }
    loadAll();
  }, [user, navigate]);

  const loadAll = () => {
    setLoading(true);
    Promise.all([getAllQuizzes(), getAllResults()])
      .then(([q, r]) => { setQuizzes(q.data); setResults(r.data); })
      .finally(() => setLoading(false));
  };

  const showMessage = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    await createQuiz(quizForm);
    setShowCreateQuiz(false);
    setQuizForm({ title: '', description: '', duration_min: 10, pass_percentage: 60 });
    loadAll();
    showMessage('✅ Quiz created successfully!');
  };

  const handleDeleteQuiz = async (id, title) => {
    if (!window.confirm(`Delete "${title}" and all its questions?`)) return;
    await deleteQuiz(id);
    loadAll();
    showMessage('🗑 Quiz deleted.');
  };

  const handleToggleActive = async (q) => {
    await updateQuiz(q.id, { ...q, is_active: q.is_active ? 0 : 1 });
    loadAll();
  };

  const openQuestions = async (quiz) => {
    setSelectedQuiz(quiz);
    const { data } = await getQuestions(quiz.id);
    setQuestions(data);
    setTab('questions');
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    await addQuestion(selectedQuiz.id, qForm);
    const { data } = await getQuestions(selectedQuiz.id);
    setQuestions(data);
    setShowAddQ(false);
    setQForm({ question_text: '', options: ['', '', '', ''], correct_index: 0 });
    showMessage('✅ Question added!');
  };

  const handleDeleteQuestion = async (qid) => {
    if (!window.confirm('Delete this question?')) return;
    await deleteQuestion(qid);
    const { data } = await getQuestions(selectedQuiz.id);
    setQuestions(data);
  };

  const statsCards = [
    { label: 'Total Quizzes', value: quizzes.length, color: 'var(--primary2)', icon: '📚' },
    { label: 'Active Quizzes', value: quizzes.filter(q => q.is_active).length, color: 'var(--success)', icon: '✅' },
    { label: 'Total Attempts', value: results.length, color: 'var(--warning)', icon: '📊' },
    { label: 'Pass Rate', value: results.length ? Math.round(results.filter(r => r.is_passed).length / results.length * 100) + '%' : '0%', color: 'var(--success)', icon: '🎯' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="brand-icon">🧠</div> QuizEngine
        </div>
        <div style={{ marginBottom: '8px', fontSize: '11px', color: 'var(--text3)', padding: '0 14px', letterSpacing: '1px', textTransform: 'uppercase' }}>Admin Panel</div>
        {[
          { id: 'overview', icon: '📊', label: 'Overview' },
          { id: 'quizzes', icon: '📚', label: 'Manage Quizzes' },
          { id: 'reports', icon: '📈', label: 'Reports' },
        ].map(item => (
          <button key={item.id} className={`admin-nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => { setTab(item.id); setSelectedQuiz(null); }}>
            <span className="admin-nav-icon">{item.icon}</span>{item.label}
          </button>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid var(--border)', marginTop: '32px' }}>
          <div style={{ padding: '12px 14px', fontSize: '13px', color: 'var(--text3)' }}>
            👤 {user?.username}
          </div>
          <button className="admin-nav-item" onClick={logout}>🚪 Logout</button>
        </div>
      </div>

      {/* Main content */}
      <div className="admin-content">
        {msg && <div className="alert alert-success">{msg}</div>}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px' }}>📊 Overview</h2>
            <div className="stats-grid mb-2">
              {statsCards.map(s => (
                <div key={s.label} className="stat-card">
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>{s.icon}</div>
                  <div className="stat-num" style={{ color: s.color }}>{s.value}</div>
                  <div className="stat-lbl">{s.label}</div>
                </div>
              ))}
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', margin: '32px 0 16px' }}>Recent Attempts</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>User</th><th>Quiz</th><th>Score</th><th>Result</th><th>Date</th></tr></thead>
                <tbody>
                  {results.slice(0, 10).map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: '600' }}>{r.full_name || r.username}</td>
                      <td>{r.quiz_title}</td>
                      <td><strong style={{ color: r.is_passed ? 'var(--success)' : 'var(--danger)' }}>{parseFloat(r.score_percent).toFixed(1)}%</strong></td>
                      <td><span className={`badge ${r.is_passed ? 'badge-green' : 'badge-red'}`}>{r.is_passed ? 'PASS' : 'FAIL'}</span></td>
                      <td style={{ color: 'var(--text3)', fontSize: '13px' }}>{new Date(r.attempt_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* QUIZZES */}
        {tab === 'quizzes' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '800' }}>📚 Manage Quizzes</h2>
              <button className="btn btn-primary" onClick={() => setShowCreateQuiz(true)}>+ Create Quiz</button>
            </div>
            {loading ? <div className="spinner" /> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Title</th><th>Duration</th><th>Questions</th><th>Pass%</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {quizzes.map((q, i) => (
                      <tr key={q.id}>
                        <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                        <td style={{ fontWeight: '600', color: 'var(--text)' }}>{q.title}</td>
                        <td>{q.duration_min} min</td>
                        <td>{q.question_count}</td>
                        <td>{q.pass_percentage}%</td>
                        <td>
                          <span className={`badge ${q.is_active ? 'badge-green' : 'badge-blue'}`}>
                            {q.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button className="btn btn-sm" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary2)' }} onClick={() => openQuestions(q)}>📋 Questions</button>
                            <button className="btn btn-sm btn-ghost" onClick={() => handleToggleActive(q)}>{q.is_active ? 'Disable' : 'Enable'}</button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDeleteQuiz(q.id, q.title)}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* QUESTIONS */}
        {tab === 'questions' && selectedQuiz && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setTab('quizzes')}>← Back</button>
              <h2 style={{ fontSize: '20px', fontWeight: '800' }}>📋 {selectedQuiz.title} — Questions</h2>
              <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setShowAddQ(true)}>+ Add Question</button>
            </div>
            {questions.length === 0
              ? <div className="alert alert-info">No questions yet. Add your first question!</div>
              : questions.map((q, i) => (
                <div key={q.id} className="card" style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '600', marginBottom: '12px' }}>{i + 1}. {q.question_text}</p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {q.options?.map((o, oi) => (
                          <div key={o.id} style={{
                            padding: '8px 12px', borderRadius: '8px', fontSize: '14px',
                            background: o.is_correct ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${o.is_correct ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`,
                            color: o.is_correct ? '#86efac' : 'var(--text3)'
                          }}>
                            <strong>{['A', 'B', 'C', 'D'][oi]}.</strong> {o.option_text}
                            {o.is_correct && ' ✓'}
                          </div>
                        ))}
                      </div>
                    </div>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteQuestion(q.id)}>🗑</button>
                  </div>
                </div>
              ))
            }
          </>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <>
            <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px' }}>📈 Score Reports</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>User</th><th>Quiz</th><th>Score</th><th>%</th><th>Result</th><th>Time</th><th>Date</th></tr></thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                      <td style={{ fontWeight: '600' }}>{r.full_name}</td>
                      <td>{r.quiz_title}</td>
                      <td>{r.correct_answers}/{r.total_questions}</td>
                      <td><strong style={{ color: r.is_passed ? 'var(--success)' : 'var(--danger)' }}>{parseFloat(r.score_percent).toFixed(1)}%</strong></td>
                      <td><span className={`badge ${r.is_passed ? 'badge-green' : 'badge-red'}`}>{r.is_passed ? 'PASS' : 'FAIL'}</span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>{Math.floor(r.time_taken_sec / 60)}m {r.time_taken_sec % 60}s</td>
                      <td style={{ color: 'var(--text3)', fontSize: '13px' }}>{new Date(r.attempt_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* CREATE QUIZ MODAL */}
      {showCreateQuiz && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCreateQuiz(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h2>Create New Quiz</h2>
              <button className="modal-close" onClick={() => setShowCreateQuiz(false)}>×</button>
            </div>
            <form onSubmit={handleCreateQuiz}>
              <div className="form-group">
                <label className="form-label">Quiz Title</label>
                <input className="form-control" required placeholder="e.g. JavaScript Basics"
                  value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="3" placeholder="Brief description..."
                  value={quizForm.description} onChange={e => setQuizForm({ ...quizForm, description: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input className="form-control" type="number" min="1" required
                    value={quizForm.duration_min} onChange={e => setQuizForm({ ...quizForm, duration_min: +e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pass Percentage (%)</label>
                  <input className="form-control" type="number" min="1" max="100" required
                    value={quizForm.pass_percentage} onChange={e => setQuizForm({ ...quizForm, pass_percentage: +e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowCreateQuiz(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD QUESTION MODAL */}
      {showAddQ && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddQ(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h2>Add Question</h2>
              <button className="modal-close" onClick={() => setShowAddQ(false)}>×</button>
            </div>
            <form onSubmit={handleAddQuestion}>
              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea className="form-control" rows="3" required placeholder="Type the question here..."
                  value={qForm.question_text} onChange={e => setQForm({ ...qForm, question_text: e.target.value })} />
              </div>
              {['A', 'B', 'C', 'D'].map((lbl, i) => (
                <div className="form-group" key={i}>
                  <label className="form-label">Option {lbl}</label>
                  <input className="form-control" required placeholder={`Option ${lbl}`}
                    value={qForm.options[i]}
                    onChange={e => {
                      const opts = [...qForm.options];
                      opts[i] = e.target.value;
                      setQForm({ ...qForm, options: opts });
                    }} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Correct Answer</label>
                <select className="form-select" value={qForm.correct_index}
                  onChange={e => setQForm({ ...qForm, correct_index: +e.target.value })}>
                  {['A', 'B', 'C', 'D'].map((l, i) => <option key={i} value={i}>Option {l}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddQ(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Question</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
