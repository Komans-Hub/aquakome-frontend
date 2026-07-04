import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not log in. Check your details and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-pond-deep px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl text-paper mb-1">
          Aqua<span className="text-ochre">kome</span>
        </h1>
        <p className="text-paper/60 text-sm mb-8">Log in to your farm dashboard.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-paper/70 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-paper/70 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
            />
          </div>
          {error && <p className="text-rust text-sm">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-ochre text-pond-deep font-medium py-2.5 hover:bg-ochre-dark transition-colors disabled:opacity-60"
          >
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="text-paper/60 text-sm mt-6">
          New to Aquakome?{' '}
          <Link to="/signup" className="text-ochre hover:underline">
            Create a farm account
          </Link>
        </p>
      </div>
    </div>
  );
}
