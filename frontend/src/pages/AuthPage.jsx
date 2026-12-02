import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { useAuth, extractUserRole, getRoleHomePath } from '../context/AuthContext';
import ErrorAlert from '../components/ErrorAlert';
import Button from '../components/Button';

const ROLE_CONFIG = {
  student: {
    title: 'Student Portal',
    signInHeading: 'Sign in as Student',
    signUpHeading: 'Create Student Account',
    subtitle: 'Submit your research poster, track evaluation status, and view your results.',
    allowSignup: true,
    badge: 'Student',
  },
  evaluator: {
    title: 'Evaluator Portal',
    signInHeading: 'Sign in as Evaluator',
    signUpHeading: 'Create Evaluator Account',
    subtitle: 'Review assigned posters, score them based on criteria, and submit evaluations.',
    allowSignup: true,
    badge: 'Evaluator',
  },
  admin: {
    title: 'Admin Portal',
    signInHeading: 'Admin Sign In',
    signUpHeading: 'Admin Sign In',
    subtitle: 'Manage posters, students, evaluators, criteria, assignments, and rankings.',
    allowSignup: false,
    badge: 'Admin',
  },
};

function formatRoleLabel(role) {
  if (role === 'student') return 'Student';
  if (role === 'evaluator') return 'Evaluator';
  if (role === 'admin') return 'Admin';
  return 'Unknown';
}

export default function AuthPage({ defaultMode = 'signin' }) {
  const { role } = useParams();
  const navigate = useNavigate();
  const { session, role: activeRole, loading: authLoading, signOut } = useAuth();

  const config = ROLE_CONFIG[role];

  const [mode, setMode] = useState(
    config?.allowSignup && defaultMode === 'signup' ? 'signup' : 'signin'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setError('');
    setSuccessMsg('');
    setPassword('');
    if (!config?.allowSignup) {
      setMode('signin');
    } else {
      setMode(defaultMode === 'signup' ? 'signup' : 'signin');
    }
  }, [role, defaultMode, config?.allowSignup]);

  if (!config) {
    return <Navigate to="/" replace />;
  }

  // Already signed in with the matching role -> go straight to role home
  if (!authLoading && session && activeRole === role) {
    return <Navigate to={getRoleHomePath(role)} replace />;
  }

  const switchMode = nextMode => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        if (!config.allowSignup) {
          setError('Public Admin registration is not allowed.');
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { role },
          },
        });

        if (signUpError) {
          const msg = signUpError.message?.toLowerCase() ?? '';
          if (
            msg.includes('already registered') ||
            msg.includes('already exists') ||
            signUpError.code === 'user_already_exists'
          ) {
            setError('An account with this email already exists. Please sign in instead.');
          } else {
            setError(signUpError.message || 'Unable to create account. Please try again.');
          }
          return;
        }

        // Supabase returns a user with an empty identities array when email confirmation
        // is enabled and the email is already registered (enumeration protection).
        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError('An account with this email already exists. Please sign in instead.');
          return;
        }

        if (!data?.session) {
          setSuccessMsg(
            'Account created! Please check your email and click the confirmation link before signing in.'
          );
          setPassword('');
          return;
        }

        navigate(getRoleHomePath(role), { replace: true });
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (signInError) {
          const msg = signInError.message?.toLowerCase() ?? '';
          if (msg.includes('invalid login credentials')) {
            setError('Incorrect email or password. Please try again.');
          } else if (msg.includes('email not confirmed')) {
            setError('Please confirm your email address before signing in. Check your inbox for the confirmation link.');
          } else {
            setError(signInError.message || 'Sign in failed. Please try again.');
          }
          return;
        }

        const userRole = extractUserRole(data.user);
        if (userRole !== role) {
          await supabase.auth.signOut();
          if (userRole) {
            setError(
              `This account is registered as ${formatRoleLabel(userRole)}. Please sign in through the ${formatRoleLabel(userRole)} portal.`
            );
          } else {
            setError(
              'This account does not have a valid role assigned for this portal. Please contact an administrator.'
            );
          }
          return;
        }

        navigate(getRoleHomePath(role), { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden" style={{ background: '#F0F6FF' }}>
      {/* Top header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <Link to="/" className="flex items-center gap-3 group">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow"
            style={{ background: '#2563EB' }}
          >
            RP
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
              Research Portal
            </p>
            <p className="text-xs text-slate-500">Evaluation System</p>
          </div>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to role selection
        </Link>
      </header>

      {/* Main auth card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-blue-100 bg-white p-7 sm:p-8 shadow-[0_4px_24px_rgba(37,99,235,0.10)]">
          <div className="mb-6 text-center">
            <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
              {config.badge} Access
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              {mode === 'signup' ? config.signUpHeading : config.signInHeading}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">{config.subtitle}</p>
          </div>

          {/* Already signed in as another role notice */}
          {!authLoading && session && activeRole && activeRole !== role && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 space-y-2">
              <p>
                You are currently signed in as <strong>{formatRoleLabel(activeRole)}</strong>.
                Sign out first to switch to the {config.badge} portal.
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => navigate(getRoleHomePath(activeRole))}>
                  Go to {formatRoleLabel(activeRole)} Portal
                </Button>
                <Button size="sm" variant="ghost" onClick={signOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4">
              <ErrorAlert message={error} onDismiss={() => setError('')} />
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="auth-email" className="text-sm font-medium text-slate-700">
                Email address <span className="text-red-500">*</span>
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@university.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="auth-password" className="text-sm font-medium text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-16 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              {mode === 'signup' ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          {/* Toggle Sign In / Create Account (Student & Evaluator only) */}
          {config.allowSignup ? (
            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
              {mode === 'signin' ? (
                <>
                  Don&apos;t have a {config.badge.toLowerCase()} account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Create account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          ) : (
            <p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
              Admin accounts cannot be publicly registered and must be provisioned by an administrator.
            </p>
          )}
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-slate-400">
        Powered by Research Portal Evaluation System
      </footer>
    </div>
  );
}
