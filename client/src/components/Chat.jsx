import { useState, useEffect } from 'react';   // added useEffect

// value sent to the server -> name shown to the user (must match AI_PROVIDERS in server/index.js)
const AI_MODELS = { gemini: 'Gemini', deepseek: 'DeepSeek' };

function Chat({ documentId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [provider, setProvider] = useState('gemini'); // which AI answers the next question
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!documentId) return;                       // nothing to load until a document is active
    fetch(`/api/history?documentId=${documentId}`, { credentials: 'include' })   // credentials: send the session cookie
      .then((r) => r.json())                        // parse the server's JSON reply
      .then((data) =>                               // data.history is the saved rows, oldest first
        setMessages(data.history.map((m) => ({ role: m.role, text: m.text })))   // reshape to what the chat renders
      );
  }, [documentId]);                  // re-run this effect each time the active document changes

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    if (!documentId) { setError('Upload a document first.'); return; }
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput(''); setLoading(true); setError('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ message: text, documentId, provider }),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setMessages((m) => [...m, { role: 'bot', text: data.reply, provider: data.provider }]);
    } catch {
      setError('Network problem. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chat" aria-label="DocChat">
      <div className="chat-log">
        {messages.map((m, i) => (
          <p key={i} className={m.role}>
            <strong>{m.role}{m.provider && ` (${AI_MODELS[m.provider]})`}:</strong> {m.text}
          </p>
        ))}
        {loading && <p className="status">{AI_MODELS[provider]} is studying your material…</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <form className="composer" onSubmit={send}>
        <label>AI model{' '}
          <select value={provider} onChange={(e) => setProvider(e.target.value)} disabled={loading}>
            {Object.entries(AI_MODELS).map(([value, name]) => (
              <option key={value} value={value}>{name}</option>
            ))}
          </select>
        </label>{' '}
        <input value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this document…" aria-label="Your question" />
        <button disabled={loading}>Ask</button>
      </form>
      <p className="disclaimer">
        Answers are AI-generated from the file you uploaded and may be inaccurate —
        always check against the original. This is a student course project; your
        uploaded text is sent to the AI service you pick (Google's Gemini API or
        DeepSeek's API), so don't upload sensitive or copyrighted material you
        don't have the right to use.
      </p>
    </section>
  );
}
export default Chat;
