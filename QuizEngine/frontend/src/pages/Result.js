import { useLocation, useNavigate } from 'react-router-dom';
import { downloadCertificate } from '../services/api';

export default function Result() {
  const { state } = useLocation();
  const navigate  = useNavigate();

  if (!state) { navigate('/dashboard'); return null; }

  const { result, certificate, quiz_title } = state;
  const { total, correct, scorePercent, passed, time_taken_sec } = result;
  const wrong = total - correct;
  const mins = Math.floor(time_taken_sec / 60);
  const secs = time_taken_sec % 60;

  const handleDownload = async () => {
    try {
      const res = await downloadCertificate(result.id);
      const url = URL.createObjectURL(new Blob([res.data], {type:'application/pdf'}));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate_${certificate.certificate_no}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download certificate. Please try again.');
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <a className="navbar-brand" href="/dashboard"><div className="brand-icon">🧠</div>QuizEngine</a>
          <div className="navbar-nav">
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          </div>
        </div>
      </nav>

      <div className="content-wrap" style={{padding:'48px 16px',textAlign:'center'}}>
        <div style={{fontSize:'56px',marginBottom:'16px'}}>{passed ? '🏆' : '😔'}</div>
        <h1 style={{fontSize:'28px',fontWeight:'800',marginBottom:'8px'}}>
          {passed ? 'Congratulations! You Passed!' : 'Better luck next time!'}
        </h1>
        <p style={{color:'var(--text3)',marginBottom:'32px'}}>{quiz_title}</p>

        <div className={`score-circle ${passed?'pass':'fail'}`}>
          <span className="score-num">{parseFloat(scorePercent).toFixed(1)}%</span>
          <span className="score-label">Score</span>
        </div>

        <div className="stats-grid" style={{maxWidth:'600px',margin:'0 auto 32px'}}>
          <div className="stat-card">
            <div className="stat-num" style={{fontSize:'28px'}}>{total}</div>
            <div className="stat-lbl">Total</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{fontSize:'28px',color:'var(--success)'}}>{correct}</div>
            <div className="stat-lbl">Correct</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{fontSize:'28px',color:'var(--danger)'}}>{wrong}</div>
            <div className="stat-lbl">Wrong</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{fontSize:'28px',color:'var(--primary2)'}}>{mins}m {secs}s</div>
            <div className="stat-lbl">Time</div>
          </div>
        </div>

        {passed && certificate && (
          <div className="cert-banner" style={{maxWidth:'600px',margin:'0 auto'}}>
            <span style={{fontSize:'40px'}}>🎓</span>
            <div style={{textAlign:'left'}}>
              <h3 style={{color:'var(--warning)',marginBottom:'6px'}}>Certificate Earned!</h3>
              <p style={{color:'var(--text3)',fontSize:'14px',marginBottom:'12px'}}>
                Certificate No: <strong style={{color:'var(--warning)',fontFamily:'JetBrains Mono,monospace'}}>
                  {certificate.certificate_no}
                </strong>
              </p>
              <button className="btn btn-warning" onClick={handleDownload}>
                ⬇ Download Certificate PDF
              </button>
            </div>
          </div>
        )}

        <div style={{display:'flex',gap:'12px',justifyContent:'center',marginTop:'32px',flexWrap:'wrap'}}>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
            🏠 Go to Dashboard
          </button>
          <button className="btn btn-ghost btn-lg" onClick={() => navigate('/history')}>
            📋 My History
          </button>
        </div>
      </div>
    </>
  );
}
