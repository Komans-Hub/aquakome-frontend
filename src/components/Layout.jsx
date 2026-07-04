import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { farm, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-pond-deep text-paper">
      <header className="border-b border-pond-reed/40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="font-display text-xl tracking-tight text-paper">
            Aqua<span className="text-ochre">kome</span>
          </Link>
          {farm && (
            <div className="flex items-center gap-4 text-sm font-body">
              <span className="text-paper/60 hidden sm:inline">{farm.farm_name}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-md border border-pond-reed hover:border-ochre hover:text-ochre transition-colors"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
