import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ICONS = {
  home: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
    </svg>
  ),
  posters: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  students: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m0-6L3 9" />
    </svg>
  ),
  evaluators: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
    </svg>
  ),
  criteria: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  assignments: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  ),
  evaluation: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  rankings: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  summary: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
};

const NAV_BY_ROLE = {
  student: [
    { to: '/student',          label: 'Student Home',       icon: ICONS.home,     end: true },
    { to: '/student/posters',  label: 'Posters',            icon: ICONS.posters },
    { to: '/student/rankings', label: 'Results & Rankings', icon: ICONS.rankings },
  ],
  evaluator: [
    { to: '/evaluator',            label: 'Evaluator Home',   icon: ICONS.home,       end: true },
    { to: '/evaluator/evaluation', label: 'Evaluate Posters', icon: ICONS.evaluation },
    { to: '/evaluator/summary',    label: 'My Summary',       icon: ICONS.summary },
  ],
  admin: [
    { to: '/admin',             label: 'Dashboard',         icon: ICONS.home,        end: true },
    { to: '/admin/posters',     label: 'Posters',           icon: ICONS.posters },
    { to: '/admin/students',    label: 'Students',          icon: ICONS.students },
    { to: '/admin/evaluators',  label: 'Evaluators',        icon: ICONS.evaluators },
    { to: '/admin/criteria',    label: 'Criteria',          icon: ICONS.criteria },
    { to: '/admin/assignments', label: 'Assignments',       icon: ICONS.assignments },
    { to: '/admin/evaluation',  label: 'Evaluation',        icon: ICONS.evaluation },
    { to: '/admin/rankings',    label: 'Rankings',          icon: ICONS.rankings },
    { to: '/admin/summary',     label: 'Evaluator Summary', icon: ICONS.summary },
  ],
};

const ROLE_LABELS = {
  student: 'Student Portal',
  evaluator: 'Evaluator Portal',
  admin: 'Admin Portal',
};

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { role, signOut } = useAuth();
  const navItems = NAV_BY_ROLE[role] ?? [];

  const handleSignOut = async () => {
    onClose();
    await signOut();
    navigate('/');
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-blue-950/60 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-30 flex w-60 flex-col
          transform transition-transform duration-200 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:static md:translate-x-0 md:flex
        `}
        style={{ background: '#1E40AF' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tracking-wide shadow-md"
            style={{ background: '#2563EB', color: '#fff' }}
          >
            RP
          </div>
          <div className="leading-tight min-w-0">
            <p className="text-sm font-bold text-white truncate">Research Portal</p>
            <p className="text-xs" style={{ color: '#93C5FD' }}>
              {ROLE_LABELS[role] ?? 'Evaluation System'}
            </p>
          </div>
        </div>

        {/* Sign out / back to role selection */}
        <button
          onClick={handleSignOut}
          className="mx-3 mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors hover:bg-white/10"
          style={{ color: '#93C5FD' }}
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
          </svg>
          Sign Out
        </button>

        {/* Section label */}
        <p className="mt-3 mb-1 px-5 text-[10px] font-semibold uppercase tracking-widest" style={{ color: '#93C5FD' }}>
          Navigation
        </p>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5">
          {navItems.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'text-white shadow-sm'
                    : 'hover:text-white'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: '#2563EB', color: '#fff' }
                  : { color: '#BFDBFE' }
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`shrink-0 transition-opacity ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>
                    {icon}
                  </span>
                  <span className="truncate">{label}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white opacity-80" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <p className="text-xs" style={{ color: '#93C5FD' }}>© 2026 Research Portal</p>
        </div>
      </aside>
    </>
  );
}
