import { useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const SUGGESTED_QUESTIONS = [
  'Summarize your background and experience',
  'What are your strongest technical skills?',
  'Tell me about your key projects',
  'What is your educational background?',
];

export default function App() {
  const [resume, setResume] = useState(null);
  const [loadingResume, setLoadingResume] = useState(true);
  const [resumeError, setResumeError] = useState('');

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm an AI assistant representing this candidate. Ask me anything about their experience, skills, projects, or education.",
    },
  ]);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadResume() {
      try {
        setLoadingResume(true);
        setResumeError('');
        const res = await fetch(`${API_BASE}/resume`);
        if (!res.ok) {
          throw new Error(`Backend returned ${res.status}`);
        }
        const data = await res.json();
        if (active) setResume(data);
      } catch (err) {
        if (active) {
          setResumeError(
            `Could not load candidate profile from ${API_BASE}. Make sure the FastAPI backend is running.`
          );
        }
      } finally {
        if (active) setLoadingResume(false);
      }
    }
    loadResume();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  async function sendQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setQuestion('');
    setSending(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      if (!res.ok) {
        throw new Error(`Backend returned ${res.status}`);
      }
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer || 'No response received from backend.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Sorry, I could not reach the backend server. Please verify the FastAPI server is running.',
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(question);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span>AIFolio</span>
          <span className="brand-badge">AI Portfolio</span>
        </div>
        <div className="status-pill">
          <span className={`status-dot ${resumeError ? 'offline' : ''}`} />
          <span>{resumeError ? 'Backend Offline' : 'AI Connected'}</span>
        </div>
      </header>

      <main className="layout-grid">
        <section className="portfolio-col">
          {loadingResume && (
            <div className="card loading-box">
              Parsing candidate resume with AI...
            </div>
          )}

          {resumeError && <div className="card error-box">{resumeError}</div>}

          {resume && (
            <>
              <div className="card">
                <h1 className="hero-name">{resume.name || 'Candidate Portfolio'}</h1>
                <div className="hero-meta">
                  {resume.email && <span>Email: {resume.email}</span>}
                  {resume.phone && <span>Phone: {resume.phone}</span>}
                  {resume.total_experience_years !== null &&
                    resume.total_experience_years !== undefined && (
                      <span>Experience: {resume.total_experience_years} yrs</span>
                    )}
                </div>
              </div>

              {resume.skills?.length > 0 && (
                <div className="card">
                  <h2 className="section-title">Skills</h2>
                  <div className="skills-wrap">
                    {resume.skills.map((skill, idx) => (
                      <span key={idx} className="skill-pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {resume.experiences?.length > 0 && (
                <div className="card">
                  <h2 className="section-title">Experience</h2>
                  <div className="exp-list">
                    {resume.experiences.map((exp, idx) => (
                      <div key={idx} className="exp-item">
                        <div className="exp-header">
                          <div>
                            <span className="exp-role">{exp.role || 'Role'}</span>
                            {exp.company && (
                              <span className="exp-company"> @ {exp.company}</span>
                            )}
                          </div>
                          {exp.duration && (
                            <span className="exp-duration">{exp.duration}</span>
                          )}
                        </div>
                        {exp.description && (
                          <p className="exp-desc">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resume.projects?.length > 0 && (
                <div className="card">
                  <h2 className="section-title">Projects</h2>
                  <ul className="simple-list">
                    {resume.projects.map((proj, idx) => (
                      <li key={idx}>{proj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {resume.education?.length > 0 && (
                <div className="card">
                  <h2 className="section-title">Education</h2>
                  <ul className="simple-list">
                    {resume.education.map((edu, idx) => (
                      <li key={idx}>{edu}</li>
                    ))}
                  </ul>
                </div>
              )}

              {resume.certifications?.length > 0 && (
                <div className="card">
                  <h2 className="section-title">Certifications</h2>
                  <ul className="simple-list">
                    {resume.certifications.map((cert, idx) => (
                      <li key={idx}>{cert}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </section>

        <aside className="card chat-card">
          <div className="chat-header">
            <h2>Ask AI About Candidate</h2>
            <p>Answers are grounded strictly in the attached resume.</p>
          </div>

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`msg ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {sending && <div className="msg assistant">Thinking...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="suggestions">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="suggestion-btn"
                onClick={() => sendQuestion(q)}
                disabled={sending}
              >
                {q}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask a recruiter question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              className="chat-send"
              disabled={sending || !question.trim()}
            >
              Send
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}
