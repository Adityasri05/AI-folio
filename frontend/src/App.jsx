import { useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const SUGGESTED_QUESTIONS = [
  'Summarize your background and experience',
  'What are your strongest technical skills?',
  'Tell me about your key projects',
  'What is your educational background?',
];

function createEmptyChat() {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title: 'New Chat',
    messages: [],
  };
}

export default function App() {
  const [backendOnline, setBackendOnline] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chats, setChats] = useState(() => [createEmptyChat()]);
  const [activeChatId, setActiveChatId] = useState(() => chats[0].id);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const chatEndRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  useEffect(() => {
    let active = true;
    async function checkBackend() {
      try {
        const res = await fetch(`${API_BASE}/`);
        if (active) setBackendOnline(res.ok);
      } catch {
        if (active) setBackendOnline(false);
      }
    }
    checkBackend();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages, sending]);

  function handleNewChat() {
    if (sending) return;
    const next = createEmptyChat();
    setChats((prev) => [next, ...prev]);
    setActiveChatId(next.id);
    setQuestion('');
  }

  async function sendQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const targetId = activeChat.id;

    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== targetId) return c;
        const isFirst = c.messages.length === 0;
        return {
          ...c,
          title: isFirst ? trimmed.slice(0, 34) + (trimmed.length > 34 ? '...' : '') : c.title,
          messages: [...c.messages, { role: 'user', content: trimmed }],
        };
      })
    );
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
      setBackendOnline(true);
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    role: 'assistant',
                    content: data.answer || 'No response received from backend.',
                  },
                ],
              }
            : c
        )
      );
    } catch {
      setBackendOnline(false);
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    role: 'assistant',
                    content:
                      'Sorry, I could not reach the backend server. Please verify the FastAPI server is running.',
                  },
                ],
              }
            : c
        )
      );
    } finally {
      setSending(false);
    }
  }

  async function handleDownloadResume() {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(`${API_BASE}/resume/download`);
      if (!res.ok) {
        throw new Error(`Download failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Aditya_Srivastav_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Could not download resume. Please verify the backend server is running.');
    } finally {
      setDownloading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(question);
  }

  return (
    <div className="chatgpt-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-top">
          <button
            type="button"
            className="new-chat-btn"
            onClick={handleNewChat}
            disabled={sending}
          >
            <span>+</span>
            <span>New Chat</span>
          </button>
        </div>

        <div className="chat-history">
          <div className="history-label">Conversations</div>
          {chats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              className={`history-item ${chat.id === activeChat.id ? 'active' : ''}`}
              onClick={() => setActiveChatId(chat.id)}
            >
              {chat.title}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            onClick={handleDownloadResume}
            disabled={downloading}
            className="download-resume-btn"
          >
            <span>{downloading ? 'Downloading...' : 'Download Resume (PDF)'}</span>
          </button>
        </div>
      </aside>

      <div className="chatgpt-shell">
        <header className="chatgpt-header">
          <div className="header-left">
            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <div className="brand">
              <span>AIFolio</span>
              <span className="brand-badge">AI Portfolio</span>
            </div>
          </div>
          <div className="status-pill">
            <span className={`status-dot ${backendOnline ? '' : 'offline'}`} />
            <span>{backendOnline ? 'AI Connected' : 'Backend Offline'}</span>
          </div>
        </header>

        <main className="chatgpt-main">
          {activeChat.messages.length === 0 ? (
            <div className="empty-state">
              <h1>Ask anything about the candidate</h1>
              <p>
                Interactive AI portfolio grounded strictly in the attached resume.
              </p>
              <div className="suggestions-grid">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="suggestion-card"
                    onClick={() => sendQuestion(q)}
                    disabled={sending}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="thread">
              {activeChat.messages.map((msg, idx) => (
                <div key={idx} className={`msg-row ${msg.role}`}>
                  <div className={`msg-bubble ${msg.role}`}>{msg.content}</div>
                </div>
              ))}
              {sending && (
                <div className="msg-row assistant">
                  <div className="msg-bubble assistant thinking">Thinking...</div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </main>

        <footer className="chatgpt-footer">
          <form className="composer" onSubmit={handleSubmit}>
            <input
              type="text"
              className="composer-input"
              placeholder="Message AIFolio..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              className="composer-send"
              disabled={sending || !question.trim()}
            >
              Send
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
