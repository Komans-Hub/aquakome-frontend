import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    owner_name: '',
    email: '',
    password: '',
    farm_name: '',
    contact_phone: '',
    location: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create your account. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    ['owner_name', 'Your name', 'text'],
    ['farm_name', 'Farm name', 'text'],
    ['email', 'Email', 'email'],
    ['password', 'Password', 'password'],
    ['contact_phone', 'Phone (optional)', 'text'],
    ['location', 'Location (optional)', 'text'],
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-pond-deep px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl text-paper mb-1">
          Aqua<span className="text-ochre">kome</span>
        </h1>
        <p className="text-paper/60 text-sm mb-8">Set up your farm account.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(([field, label, type]) => (
            <div key={field}>
              <label className="block text-sm text-paper/70 mb-1">{label}</label>
              <input
                type={type}
                required={!label.includes('optional')}
                value={form[field]}
                onChange={update(field)}
                className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
              />
            </div>
          ))}
          {error && <p className="text-rust text-sm">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-ochre text-pond-deep font-medium py-2.5 hover:bg-ochre-dark transition-colors disabled:opacity-60"
          >
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-paper/60 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-ochre hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
