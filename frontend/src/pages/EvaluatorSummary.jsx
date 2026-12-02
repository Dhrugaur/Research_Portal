import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Button from '../components/Button';
import { getEvaluators } from '../services/evaluatorService';
import { getEvaluatorSummary, getMyEvaluatorSummary } from '../services/assignmentService';
import { extractError } from '../services/api';
import { useAuth } from '../context/AuthContext';

function SummaryStats({ summary }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          { label: 'Total',     value: summary.totalAssignments,     color: 'text-slate-900' },
          { label: 'Pending',   value: summary.pendingAssignments,   color: 'text-amber-600' },
          { label: 'Evaluated', value: summary.evaluatedAssignments, color: 'text-green-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-lg bg-slate-50 border border-slate-100 py-3">
            <p className="text-xs text-slate-400 mb-0.5">{label}</p>
            <p className={`text-xl font-bold ${color}`}>{value ?? '—'}</p>
          </div>
        ))}
      </div>

      {summary.totalAssignments > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>Progress</span>
            <span>{summary.evaluatedAssignments}/{summary.totalAssignments}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-blue-500 transition-all"
              style={{ width: `${(summary.evaluatedAssignments / summary.totalAssignments) * 100}%` }}
            />
          </div>
        </div>
      )}
    </>
  );
}

function EvaluatorSummaryCard({ evaluator }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    getEvaluatorSummary(evaluator.id)
      .then(setSummary)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, [evaluator.id]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
          {evaluator.fullName?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{evaluator.fullName}</p>
          <p className="text-xs text-slate-400">{evaluator.email}</p>
        </div>
        {evaluator.department && (
          <span className="ml-auto rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-500">
            {evaluator.department}
          </span>
        )}
      </div>

      <div className="px-5 py-4">
        {loading ? <Spinner size="sm" /> : err ? (
          <p className="text-xs text-red-500">{err}</p>
        ) : summary ? (
          <SummaryStats summary={summary} />
        ) : (
          <p className="text-sm text-slate-400">No data available.</p>
        )}
      </div>
    </div>
  );
}

export default function EvaluatorSummary() {
  const { role, user } = useAuth();
  const isEvaluator = role === 'evaluator';

  const [evaluators, setEvaluators] = useState([]);
  const [mySummary, setMySummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    if (isEvaluator) {
      getMyEvaluatorSummary()
        .then(setMySummary)
        .catch(ex => setErr(extractError(ex)))
        .finally(() => setLoading(false));
    } else {
      getEvaluators()
        .then(setEvaluators)
        .catch(ex => setErr(extractError(ex)))
        .finally(() => setLoading(false));
    }
  };
  useEffect(load, [isEvaluator]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Evaluator Summary"
        subtitle={
          isEvaluator
            ? 'Your assignment counts and evaluation progress'
            : 'Assignment counts and evaluation progress per evaluator'
        }
        actions={<Button variant="secondary" size="sm" onClick={load}>↻ Refresh</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {loading ? <Spinner /> : isEvaluator ? (
        mySummary ? (
          <div className="max-w-md rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                E
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">My Evaluation Summary</p>
                {user?.email && <p className="text-xs text-slate-400">{user.email}</p>}
              </div>
            </div>
            <div className="px-5 py-4">
              <SummaryStats summary={mySummary} />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-400">
            No summary data available.
          </div>
        )
      ) : evaluators.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-400">
          No evaluators registered yet.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {evaluators.map(e => <EvaluatorSummaryCard key={e.id} evaluator={e} />)}
        </div>
      )}
    </div>
  );
}
