import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './index.css';

const KEY = 'session';
const read = () => JSON.parse(localStorage.getItem(KEY));

function App() {
  const [session, setSession] = useState(read);
  // Keeps login and logout in step across tabs.
  useEffect(() => {
    const sync = () => setSession(read());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const update = (next) => {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
    setSession(next);
  };
  return session
    ? <Dashboard key={session.token} session={session} onLogout={() => update(null)} />
    : <Login onLogin={update} />;
}

createRoot(document.getElementById('root')).render(<App />);
