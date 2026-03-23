import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { startQuiz, submitQuiz } from '../services/api';

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    startQuiz(id)
      .then(({ data }) => {
        setQuiz(data.quiz);
        setQuestions(data.questions);
        setTimeLeft(data.quiz.duration_min * 60);
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    try {
      const { data } = await submitQuiz({ quiz_id: id, answers, time_taken_sec: timeTaken });
      navigate('/result', { state: data });
    } catch (err) {
      alert('Submission failed. Please try again.');
      setSubmitting(false);
    }
  }, [id, answers, startTime, navigate, submitting]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || loading) return;
    if (timeLeft === 0) { handleSubmit(); return; }
    const t = setTimeout(() => setTimeLeft(tl => tl - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, loading, handleSubmit]);

  if (loading) return <div><div className="spinner"/></div>;

  const q = questions[current];
  const mins = String(Math.floor(timeLeft / 60)).padStart(2,'0');
  const secs = String(timeLeft % 60).padStart(2,'0');
  const letters = ['A','B','C','D'];

  return (
    <>
      {/* Header bar */}
      <div className="quiz-header-bar">
        <div className="quiz-header-inner">
          <div>
            <div style={{fontWeight:'700',fontSize:'16px'}}>{quiz?.title}</div>
            <div style={{fontSize:'13px',color:'var(--text3)'}}>
              Question {current+1} of {questions.length}
            </div>
          </div>
          <div className={`timer-display ${timeLeft <= 60 ? 'warning' : ''}`}>
            ⏱ {mins}:{secs}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => window.confirm('Submit quiz now?') && handleSubmit()}
            disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </div>
        <div className="progress-bar-wrap" style={{marginTop:'8px'}}>
          <div className="progress-bar" style={{width:`${((current+1)/questions.length)*100}%`}}/>
        </div>
      </div>

      {/* Question */}
      <div className="content-wrap" style={{padding:'32px 16px'}}>
        <div className="question-dots">
          {questions.map((_, i) => (
            <button key={i}
              className={`q-dot ${i===current?'active':''} ${answers[questions[i].id]?'answered':''}`}
              onClick={() => setCurrent(i)}>
              {i+1}
            </button>
          ))}
        </div>

        <div className="card">
          <div style={{display:'flex',gap:'14px',alignItems:'flex-start',marginBottom:'24px'}}>
            <div style={{
              minWidth:'36px',height:'36px',borderRadius:'10px',
              background:'linear-gradient(135deg,var(--primary),var(--primary2))',
              display:'flex',alignItems:'center',justifyContent:'center',
              fontWeight:'800',fontSize:'14px',color:'white'
            }}>{current+1}</div>
            <h2 style={{fontSize:'18px',fontWeight:'600',lineHeight:'1.5'}}>{q.question_text}</h2>
          </div>

          <div>
            {q.options.map((opt, i) => (
              <button key={opt.id}
                className={`option-item ${answers[q.id]===opt.id?'selected':''}`}
                onClick={() => setAnswers({...answers, [q.id]: opt.id})}>
                <span className="option-letter">{letters[i]}</span>
                {opt.option_text}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div style={{display:'flex',justifyContent:'space-between',marginTop:'24px'}}>
          <button className="btn btn-ghost"
            onClick={() => setCurrent(c => c-1)} disabled={current===0}>
            ← Previous
          </button>
          {current < questions.length-1
            ? <button className="btn btn-primary" onClick={() => setCurrent(c => c+1)}>
                Next →
              </button>
            : <button className="btn btn-success"
                onClick={() => window.confirm('Submit quiz now?') && handleSubmit()}
                disabled={submitting}>
                ✓ {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
          }
        </div>
      </div>
    </>
  );
}
