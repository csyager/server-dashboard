import { useState } from 'react';
import { api } from '@/lib/api';

export function Login({ onLogin }) {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await api.login(secret);
      localStorage.setItem('dashboard_token', token);
      onLogin();
    } catch (err) {
      setError(err.message || 'Invalid secret');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-surface-800 border border-surface-600 rounded-2xl p-8 w-full max-w-sm">
        <h1 className="text-xl font-semibold text-slate-100 mb-1">Server Dashboard</h1>
        <p className="text-sm text-slate-400 mb-6">Enter your access secret to continue.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="Secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            autoFocus
            className="w-full bg-surface-700 border border-surface-600 rounded-lg px-4 py-2.5
                       text-slate-100 placeholder-slate-500 focus:outline-none
                       focus:ring-2 focus:ring-accent focus:border-transparent transition"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading || !secret}
            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed
                       text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Verifying…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
