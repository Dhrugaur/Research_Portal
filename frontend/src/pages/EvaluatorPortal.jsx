import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';
import { getMyPendingAssignments, getMyEvaluatorSummary } from '../services/assignmentService';
import { extractError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EvaluatorPortal() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [pending, setPending] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([getMyPendingAssignments(), getMyEvaluatorSummary()])
      .then(([pendingList, summaryData]) => {
        setPending(pendingList);
        setSummary(summaryData);
      })
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evaluator Portal"
        subtitle="Review pending assignments and submit your evaluations"
        actions={
          <Button variant="secondary" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        }
      />

      {/* Info banner */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-4 flex items-start gap-3">
        <span className="text-xl mt-0.5">👩‍🏫</span>
        <div>
          <p className="text-sm font-semibold text-blue-800">Evaluator Area</p>
          <p className="text-xs text-blue-600 mt-0.5">
            Below are the pending poster assignments assigned specifically to your evaluator account.
            Click <strong>"Start Evaluating"</strong> to open the full scoring interface.
          </p>
        </div>
      </div>

      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {err && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">Unable to access evaluator portal</p>
          <p className="mt-1 text-xs text-amber-700">
            {err.toLowerCase().includes('evaluator') || err.toLowerCase().includes('forbidden') || err.toLowerCase().includes('denied')
              ? 'Your sign-in is verified, but no matching evaluator record was found for your email address. Please verify that your account email matches a registered evaluator or contact an administrator.'
              : err}
          </p>
        </div>
      )}

      {loading ? <Spinner /> : err ? null : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Pending Assignments</h2>
            <span className="text-xs text-slate-400">{pending.length} pending</span>
          </div>
          {pending.length === 0 ? (
            summary?.totalAssignments === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-2xl mb-2">📋</p>
                <p className="text-sm text-slate-500 font-medium">No assignments have been assigned to you yet.</p>
                <p className="text-xs text-slate-400 mt-1">
                  Once an administrator assigns a submitted poster to your account, it will appear here.
                </p>
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <p className="text-2xl mb-2">🎉</p>
                <p className="text-sm text-slate-500 font-medium">You have no pending evaluations.</p>
                <p className="text-xs text-slate-400 mt-1">All assigned posters have been evaluated.</p>
              </div>
            )
          ) : (
            <ul className="divide-y divide-slate-100">
              {pending.map(a => (
                <li key={a.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {a.poster?.title ?? `Poster #${a.poster?.id ?? a.id}`}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Evaluator: {a.evaluator?.fullName ?? '—'}
                      {a.assignedAt && (
                        <span className="ml-2">· {new Date(a.assignedAt).toLocaleDateString()}</span>
                      )}
                    </p>
                  </div>
                  <Badge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="primary" onClick={() => navigate('/evaluator/evaluation')}>
          Start Evaluating →
        </Button>
        <Button variant="secondary" onClick={() => navigate('/evaluator/summary')}>
          View My Summary
        </Button>
      </div>
    </div>
  );
}
