import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ErrorAlert from '../components/ErrorAlert';
import { getPosters } from '../services/posterService';
import { getStudents } from '../services/studentService';
import { getEvaluators } from '../services/evaluatorService';
import { getAssignments, getPendingAssignments } from '../services/assignmentService';
import { extractError } from '../services/api';

// Fetch each resource independently — a single failure shows an error
// for that card rather than zeroing out everything.
function useDashboardData() {
  const [state, setState] = useState({
    posters:     { data: null, loading: true, error: null },
    students:    { data: null, loading: true, error: null },
    evaluators:  { data: null, loading: true, error: null },
    assignments: { data: null, loading: true, error: null },
    pending:     { data: null, loading: true, error: null },
  });

  useEffect(() => {
    const set = key => ({ data = null, loading = false, error = null }) =>
      setState(s => ({ ...s, [key]: { data, loading, error } }));

    getPosters()
      .then(data => set('posters')({ data }))
      .catch(e   => set('posters')({ error: extractError(e) }));

    getStudents()
      .then(data => set('students')({ data }))
      .catch(e   => set('students')({ error: extractError(e) }));

    getEvaluators()
      .then(data => set('evaluators')({ data }))
      .catch(e   => set('evaluators')({ error: extractError(e) }));

    getAssignments()
      .then(data => set('assignments')({ data }))
      .catch(e   => set('assignments')({ error: extractError(e) }));

    getPendingAssignments()
      .then(data => set('pending')({ data }))
      .catch(e   => set('pending')({ error: extractError(e) }));
  }, []);

  return state;
}

function StatCardOrError({ icon, label, loading, error, value }) {
  if (loading) return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse">
      <div className="h-11 w-11 rounded-lg bg-slate-100" />
      <div className="space-y-2">
        <div className="h-3 w-20 rounded bg-slate-100" />
        <div className="h-6 w-10 rounded bg-slate-100" />
      </div>
    </div>
  );
  if (error) return (
    <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-5">
      <span className="text-xl">⚠️</span>
      <div>
        <p className="text-xs font-medium text-red-600">{label}</p>
        <p className="text-xs text-red-400 mt-0.5 truncate max-w-[12rem]">{error}</p>
      </div>
    </div>
  );
  return <StatCard icon={icon} label={label} value={value} />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { posters, students, evaluators, assignments, pending } = useDashboardData();

  const posterList    = posters.data     ?? [];
  const assignList    = assignments.data ?? [];
  const completed     = assignList.filter(a => a.status === 'EVALUATED').length;
  const recent        = [...posterList].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <StatCardOrError icon="📋" label="Total Posters"
          loading={posters.loading} error={posters.error} value={posterList.length} />
        <StatCardOrError icon="🎓" label="Students"
          loading={students.loading} error={students.error} value={students.data?.length ?? 0} />
        <StatCardOrError icon="👩‍🏫" label="Evaluators"
          loading={evaluators.loading} error={evaluators.error} value={evaluators.data?.length ?? 0} />
        <StatCardOrError icon="⏳" label="Pending"
          loading={pending.loading} error={pending.error} value={pending.data?.length ?? 0} />
        <StatCardOrError icon="✅" label="Completed"
          loading={assignments.loading} error={assignments.error} value={completed} />
      </div>

      {/* Backend unreachable warning */}
      {posters.error && (
        <ErrorAlert message={`Backend may be unreachable: ${posters.error}`} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent submissions */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Poster Submissions</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/posters')}>View all →</Button>
          </div>
          {posters.loading ? (
            <div className="px-5 py-6"><Spinner size="sm" /></div>
          ) : posters.error ? (
            <p className="px-5 py-6 text-sm text-red-500">Could not load posters.</p>
          ) : recent.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-400">No posters submitted yet.</p>
              <Button variant="primary" size="sm" className="mt-3" onClick={() => navigate('/admin/posters')}>
                Submit a Poster
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map(p => (
                <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{p.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {p.authorName ?? (p.department ? p.department : '—')}
                    </p>
                  </div>
                  <Badge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick actions */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 p-5">
            {[
              { label: 'Submit Poster',    path: '/admin/posters',     icon: '📋' },
              { label: 'Add Student',      path: '/admin/students',    icon: '🎓' },
              { label: 'Add Evaluator',    path: '/admin/evaluators',  icon: '👩‍🏫' },
              { label: 'Create Assignment',path: '/admin/assignments', icon: '🔗' },
              { label: 'Enter Scores',     path: '/admin/evaluation',  icon: '✍️' },
              { label: 'View Rankings',    path: '/admin/rankings',    icon: '🏆' },
            ].map(a => (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors text-left"
              >
                <span className="text-base">{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Evaluation progress */}
      {!assignments.loading && !assignments.error && assignList.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900">Evaluation Progress</span>
            <span className="text-slate-500 tabular-nums">{completed} / {assignList.length} evaluated</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100">
            <div
              className="h-2.5 rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${assignList.length ? Math.round((completed / assignList.length) * 100) : 0}%` }}
            />
          </div>
          <p className="mt-1.5 text-right text-xs text-slate-400">
            {assignList.length ? Math.round((completed / assignList.length) * 100) : 0}% complete
          </p>
        </div>
      )}
    </div>
  );
}
