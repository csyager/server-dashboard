import { useState } from 'react';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';

function isTokenPresent() {
  return !!localStorage.getItem('dashboard_token');
}

export default function App() {
  const [authed, setAuthed] = useState(isTokenPresent);

  function logout() {
    localStorage.removeItem('dashboard_token');
    setAuthed(false);
  }

  return authed ? (
    <Dashboard onLogout={logout} />
  ) : (
    <Login onLogin={() => setAuthed(true)} />
  );
}
