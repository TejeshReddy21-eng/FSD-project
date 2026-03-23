import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyResults, downloadCertificate } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function History() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyResults()
      .then(r => setResults(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (resultId, certNo) => {
    try {
      const res = await downloadCertificate(resultId);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate_${certNo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download certificate.');
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <a className="navbar-brand" href="/dashboard">
            <div className="brand-icon">🧠</div>QuizEngine
          </a>
          <div className="navbar-nav">
            <a className="nav-link" href="/dashboard">Dashboard</a>
            <a className="nav-link active" href="/history">History</a>
            <span style={{ color: 'var(--text3)', fontSize: '14px', padding: '0 8px' }}>|</span>
            <span style={{ color: 'var(--text2)', fontSize: '14px', padding: '0 8px' }}>
              👤 {user?.username}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
          </div>
        </div>
      </nav>

      <div className="container" style={{ padding: '32px 16px' }}>
        <div className="dash-header">
          <h1>My Quiz History</h1>
          <p>All your previous quiz attempts and certificates</p>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : results.length === 0 ? (
          <div className="alert alert-info">
            You haven't attempted any quizzes yet.{' '}
            <a href="/dashboard" style={{ color: 'var(--primary2)' }}>Take your first quiz →</a>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Result</th>
                  <th>Time</th>
                  <th>Date</th>
                  <th>Certificate</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                    <td style={{ fontWeight: '600', color: 'var(--text)' }}>{r.quiz_title}</td>
                    <td>{r.correct_answers}/{r.total_questions}</td>
                    <td>
                      <strong style={{ color: r.is_passed ? 'var(--success)' : 'var(--danger)' }}>
                        {parseFloat(r.score_percent).toFixed(1)}%
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${r.is_passed ? 'badge-green' : 'badge-red'}`}>
                        {r.is_passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
                      {Math.floor(r.time_taken_sec / 60)}m {r.time_taken_sec % 60}s
                    </td>
                    <td style={{ color: 'var(--text3)', fontSize: '13px' }}>
                      {new Date(r.attempt_date).toLocaleDateString()}
                    </td>
                    <td>
                      {r.certificate_no ? (
                        <button
                          className="btn btn-warning btn-sm"
                          onClick={() => handleDownload(r.id, r.certificate_no)}
                        >
                          ⬇ PDF
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text3)', fontSize: '13px' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
