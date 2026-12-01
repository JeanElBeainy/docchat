import { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Uploader from './components/Uploader';
import Chat from './components/Chat';

function App() {
  const [user, setUser] = useState(null);
  const [documentId, setDocumentId] = useState(null); // the active uploaded document
  const [documentTitle, setDocumentTitle] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(true);   // assume open until /api/me answers (avoids a flash)

  useEffect(() => { // on load, ask "who am I?"
    fetch('/api/me', { credentials: 'include' })
      .then((r) => r.json())
      // store BOTH the logged-in user and whether sign-up is open
      .then((data) => { setUser(data.user); setRegistrationOpen(data.registrationOpen); });
  }, []);

  // after login (including after a reload), re-select the most recent document so its chat history loads
  useEffect(() => {
    if (!user) return;                                    // wait until we know who's logged in
    fetch('/api/documents', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.documents.length) {
          setDocumentId(data.documents[0].id);
          setDocumentTitle(data.documents[0].title);   // ADDED: remember the title for the uploader
        }
      });
  }, [user]);                                             // runs when `user` becomes set

  async function logout() {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  }

  if (user) { // LOGGED IN: upload + chat
    return (
      <main className="workspace">
        <header className="topbar">
          <h1>DocChat</h1>
          <p>Hi, {user.name}! <button onClick={logout}>Log out</button></p>
        </header>
        <Uploader onUploaded={setDocumentId} currentTitle={documentTitle} />
        <Chat documentId={documentId} />
      </main>
    );
  }
  return ( // LOGGED OUT: the forms
    <main className="auth">
      <header className="masthead">
        <h1>DocChat</h1>
        <p>Upload a chapter or your lecture notes, then ask questions about it. Every answer comes from your file.</p>
      </header>
      <div className="auth-forms">
        <section>
          <h2>Create an account</h2>
          {/* closed on the live site → the form shows but is disabled */}
          <RegisterForm onLoggedIn={setUser} disabled={!registrationOpen} />
        </section>
        <section>
          <h2>Or log in</h2>
          <LoginForm onLoggedIn={setUser} />
        </section>
      </div>
    </main>
  );
}
export default App;
