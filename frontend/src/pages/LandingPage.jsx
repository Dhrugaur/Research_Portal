import { useNavigate } from 'react-router-dom';

/* ── Decorative SVG blob used top-left and bottom-right ── */
function Blob({ className, style }) {
  return (
    <svg viewBox="0 0 500 500" className={className} style={style} aria-hidden="true">
      <ellipse cx="250" cy="250" rx="250" ry="220" fill="currentColor" />
    </svg>
  );
}

/* ── Graduation cap icon ── */
function IconStudent() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#EFF6FF" />
      <path d="M24 14L10 21l14 7 14-7-14-7z" stroke="#2563EB" strokeWidth="1.8"
        strokeLinejoin="round" fill="#DBEAFE" />
      <path d="M10 21v8" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 24.5v5a7 7 0 0014 0v-5" stroke="#2563EB" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Evaluator / check-person icon ── */
function IconEvaluator() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#EFF6FF" />
      <circle cx="21" cy="19" r="5" stroke="#2563EB" strokeWidth="1.8" fill="#DBEAFE" />
      <path d="M11 37c0-5.523 4.477-10 10-10h2" stroke="#2563EB" strokeWidth="1.8"
        strokeLinecap="round" />
      <path d="M31 29l3 3 5-5" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"
        strokeLinejoin="round" />
    </svg>
  );
}

/* ── Shield icon (admin) ── */
function IconShield() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
      <path d="M10 2L3 5v5c0 4.418 3.134 8.123 7 8.944C13.866 18.123 17 14.418 17 10V5l-7-3z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Open-book decorative icon in hero ── */
function IconBook() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-14 w-14 mx-auto mb-3" aria-hidden="true">
      {/* Laurel wreath simplified */}
      <ellipse cx="12" cy="40" rx="7" ry="11" fill="#DBEAFE" transform="rotate(-25 12 40)" />
      <ellipse cx="52" cy="40" rx="7" ry="11" fill="#DBEAFE" transform="rotate(25 52 40)" />
      {/* Book */}
      <rect x="10" y="20" width="44" height="28" rx="3" fill="#2563EB" opacity=".15" />
      <path d="M32 22v24M12 22h20v24H12V22zM32 22h20v24H32V22z" stroke="#2563EB" strokeWidth="2"
        strokeLinejoin="round" />
      <path d="M17 27h10M17 32h10M17 37h6" stroke="#2563EB" strokeWidth="1.5"
        strokeLinecap="round" />
      <path d="M37 27h10M37 32h10M37 37h6" stroke="#2563EB" strokeWidth="1.5"
        strokeLinecap="round" />
    </svg>
  );
}

/* ── Role card ── */
function RoleCard({ icon, title, description, buttonLabel, onClick }) {
  return (
    <div
      className="relative flex flex-col items-center rounded-2xl bg-white px-8 py-9 text-center
                 shadow-[0_4px_24px_rgba(37,99,235,0.10)] border border-blue-100
                 transition-all duration-200 hover:shadow-[0_8px_32px_rgba(37,99,235,0.18)]
                 hover:-translate-y-0.5 w-full max-w-sm"
    >
      {/* pale-blue pill top-right accent */}
      <div
        className="absolute top-0 right-0 h-20 w-20 rounded-bl-[4rem] rounded-tr-2xl opacity-40"
        style={{ background: 'linear-gradient(135deg,#BFDBFE,#EFF6FF)' }}
        aria-hidden="true"
      />
      <div className="relative mb-4">{icon}</div>
      <h2 className="text-xl font-bold mb-3" style={{ color: '#0F172A' }}>{title}</h2>
      <p className="text-sm leading-relaxed mb-7" style={{ color: '#64748B' }}>{description}</p>
      <button
        onClick={onClick}
        className="flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3
                   text-sm font-semibold text-white shadow-md transition-all duration-150
                   hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2
                   focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        style={{ background: '#2563EB' }}
      >
        <svg className="h-4 w-4 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        {buttonLabel}
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   LANDING PAGE
══════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: '#F0F6FF' }}>

      {/* ── Decorative blobs ── */}
      <Blob
        className="pointer-events-none absolute -top-28 -left-24 h-[26rem] w-[26rem] opacity-25"
        style={{ color: '#2563EB' }}
      />
      <Blob
        className="pointer-events-none absolute top-10 -left-10 h-56 w-56 opacity-15"
        style={{ color: '#3B82F6' }}
      />
      <Blob
        className="pointer-events-none absolute -bottom-28 -right-24 h-[26rem] w-[26rem] opacity-25"
        style={{ color: '#1E40AF' }}
      />
      <Blob
        className="pointer-events-none absolute bottom-10 -right-10 h-56 w-56 opacity-15"
        style={{ color: '#2563EB' }}
      />

      {/* ── Top header ── */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow"
            style={{ background: '#2563EB' }}
          >
            RP
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold" style={{ color: '#0F172A' }}>Research Portal</p>
            <p className="text-xs" style={{ color: '#64748B' }}>Evaluation System</p>
          </div>
        </div>

        {/* Nav pills */}
        <nav className="hidden sm:flex items-center gap-1">
          {['Home', 'About', 'Guidelines', 'Contact'].map((item, i) => (
            <span
              key={item}
              className="px-4 py-1.5 rounded-full text-sm font-medium cursor-default select-none transition-colors"
              style={
                i === 0
                  ? { background: '#E0ECFF', color: '#1E40AF', border: '1px solid #BFDBFE' }
                  : { color: '#64748B' }
              }
            >
              {item}
            </span>
          ))}
        </nav>
      </header>

      {/* ── Hero ── */}
      <main className="relative z-10 flex flex-col items-center px-4 pb-16 pt-8 sm:pt-12">
        <IconBook />

        <h1
          className="text-3xl sm:text-4xl font-extrabold text-center leading-tight tracking-tight"
          style={{ color: '#0F172A' }}
        >
          Research Poster Evaluation Portal
        </h1>
        <p className="mt-3 text-base sm:text-lg text-center" style={{ color: '#64748B' }}>
          Submit, Evaluate, and Discover Innovative Research
        </p>
        {/* Blue underline accent */}
        <div
          className="mt-4 h-1 w-14 rounded-full"
          style={{ background: '#2563EB' }}
          aria-hidden="true"
        />

        {/* ── Role cards ── */}
        <div className="mt-10 flex flex-col sm:flex-row gap-6 items-center sm:items-stretch justify-center w-full max-w-2xl">
          <RoleCard
            icon={<IconStudent />}
            title="Login as Student"
            description="Submit your research poster, track evaluation status, and view your results."
            buttonLabel="Login as Student"
            onClick={() => navigate('/login/student')}
          />
          <RoleCard
            icon={<IconEvaluator />}
            title="Login as Evaluator"
            description="Review assigned posters, score them based on evaluation criteria, and submit your evaluations."
            buttonLabel="Login as Evaluator"
            onClick={() => navigate('/login/evaluator')}
          />
        </div>

        {/* ── Admin divider + button ── */}
        <div className="mt-10 flex items-center gap-4 w-full max-w-xs">
          <div className="flex-1 h-px" style={{ background: '#CBD5E1' }} />
          <span className="text-sm" style={{ color: '#94A3B8' }}>or</span>
          <div className="flex-1 h-px" style={{ background: '#CBD5E1' }} />
        </div>

        <button
          onClick={() => navigate('/login/admin')}
          className="mt-4 flex items-center gap-2 rounded-full border bg-white px-7 py-2.5
                     text-sm font-semibold transition-all duration-150
                     hover:bg-blue-50 hover:border-blue-300 active:scale-[0.98]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          style={{ color: '#1E40AF', borderColor: '#CBD5E1' }}
        >
          <IconShield />
          Admin Login
        </button>

        <p className="mt-10 text-xs" style={{ color: '#94A3B8' }}>
          Powered by Research Portal Evaluation System
        </p>
      </main>
    </div>
  );
}
