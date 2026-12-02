import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_META = {
  student:   { initial: 'S', label: 'Student' },
  evaluator: { initial: 'E', label: 'Evaluator' },
  admin:     { initial: 'A', label: 'Admin' },
};

export default function Header({ onMenuToggle, pageTitle }) {
  const navigate = useNavigate();
  const { role, user, signOut } = useAuth();
  const meta = ROLE_META[role] ?? { initial: '?', label: 'Guest' };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 flex h-13 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left: hamburger (mobile) + page title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuToggle}
          className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
          aria-label="Toggle sidebar"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-sm font-semibold text-slate-900 truncate">{pageTitle}</h1>
      </div>

      {/* Right: role pill + sign out */}
      <div className="flex shrink-0 items-center gap-2">
        <div
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5"
          title={user?.email ?? meta.label}
        >
          <div className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold select-none">
            {meta.initial}
          </div>
          <span className="hidden sm:inline text-xs font-medium text-slate-700">
            {meta.label}
          </span>
          {user?.email && (
            <span className="hidden md:inline text-xs text-slate-400 max-w-[11rem] truncate">
              · {user.email}
            </span>
          )}
        </div>
        <button
          onClick={handleSignOut}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}
