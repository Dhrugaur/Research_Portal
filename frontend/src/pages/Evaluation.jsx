import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';
import FormField from '../components/FormField';
import { getMyPendingAssignments, markAsEvaluated } from '../services/assignmentService';
import { getCriteria } from '../services/criteriaService';
import { createScore, getScoresByAssignment, getWeightedTotal } from '../services/scoreService';
import { extractError } from '../services/api';

function ScoreForm({ assignment, criteria, onDone }) {
  const [marks, setMarks] = useState({});     // criterionId → string
  const [comments, setComments] = useState({}); // criterionId → string
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitErr, setSubmitErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingScores, setExistingScores] = useState([]);
  const [weightedTotal, setWeightedTotal] = useState(null);
  const [loadingExisting, setLoadingExisting] = useState(true);

  // Load existing scores for this assignment
  useEffect(() => {
    getScoresByAssignment(assignment.id)
      .then(scores => {
        setExistingScores(scores);
        const m = {}; const c = {};
        scores.forEach(s => {
          m[s.criterion?.id] = String(s.marksAwarded);
          c[s.criterion?.id] = s.comments || '';
        });
        setMarks(m); setComments(c);
      })
      .catch(() => {})
      .finally(() => setLoadingExisting(false));

    getWeightedTotal(assignment.id)
      .then(t => setWeightedTotal(t))
      .catch(() => {});
  }, [assignment.id]);

  const validate = () => {
    const e = {};
    criteria.forEach(c => {
      const v = Number(marks[c.id]);
      if (marks[c.id] === undefined || marks[c.id] === '')
        e[c.id] = 'Enter marks.';
      else if (isNaN(v) || v < 0)
        e[c.id] = 'Must be ≥ 0.';
      else if (v > c.maxMarks)
        e[c.id] = `Cannot exceed ${c.maxMarks}.`;
    });
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setSubmitErr('');
    try {
      await Promise.all(
        criteria.map(c =>
          createScore(assignment.id, c.id, Number(marks[c.id]), comments[c.id] || undefined)
        )
      );
      // refresh weighted total
      const total = await getWeightedTotal(assignment.id);
      setWeightedTotal(total);
      // mark evaluated
      await markAsEvaluated(assignment.id);
      onDone();
    } catch (ex) {
      setSubmitErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  if (loadingExisting) return <Spinner />;

  return (
    <form onSubmit={submit} className="space-y-5">
      <ErrorAlert message={submitErr} onDismiss={() => setSubmitErr('')} />

      {/* Assignment info */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-4 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">Poster</p>
        <p className="text-sm font-semibold text-slate-900">{assignment.poster?.title ?? '—'}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-500 mt-2">Evaluator</p>
        <p className="text-sm text-slate-700">{assignment.evaluator?.fullName ?? '—'}</p>
      </div>

      {/* Criteria rows */}
      <div className="space-y-4">
        {criteria.map(c => (
          <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                {c.description && <p className="text-xs text-slate-400 mt-0.5">{c.description}</p>}
              </div>
              <div className="text-right text-xs text-slate-500">
                <span className="font-medium text-blue-600">{c.maxMarks} marks</span>
                <span className="mx-1">·</span>
                <span>{c.weightage}% weight</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField
                label={`Marks (max ${c.maxMarks})`} id={`marks-${c.id}`}
                type="number" min="0" max={c.maxMarks} step="0.01"
                value={marks[c.id] ?? ''}
                onChange={e => setMarks(m => ({ ...m, [c.id]: e.target.value }))}
                error={fieldErrors[c.id]}
              />
              <FormField
                label="Comments" id={`comments-${c.id}`}
                value={comments[c.id] ?? ''}
                onChange={e => setComments(cm => ({ ...cm, [c.id]: e.target.value }))}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Weighted total */}
      {weightedTotal !== null && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-green-700">Current Weighted Total</span>
          <span className="text-lg font-bold text-green-700">{Number(weightedTotal).toFixed(2)}</span>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="primary" type="submit" loading={loading}>Submit Scores & Mark Evaluated</Button>
      </div>
    </form>
  );
}

export default function Evaluation() {
  const [assignments, setAssignments] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);

  const load = () => {
    setLoading(true); setDone(false); setSelected(null);
    Promise.all([getMyPendingAssignments(), getCriteria()])
      .then(([a, c]) => { setAssignments(a); setCriteria(c); })
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  return (
    <div className="space-y-5">
      <PageHeader title="Evaluation" subtitle="Enter scores for pending assignments" />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {err && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">Unable to load evaluation assignments</p>
          <p className="mt-1 text-xs text-amber-700">
            {err.toLowerCase().includes('evaluator') || err.toLowerCase().includes('forbidden') || err.toLowerCase().includes('denied')
              ? 'Your sign-in is verified, but no matching evaluator record was found for your email address. Please verify that your account email matches a registered evaluator or contact an administrator.'
              : err}
          </p>
        </div>
      )}

      {loading ? <Spinner /> : err ? null : (
        <>
          {/* Assignment selector */}
          {!selected ? (
            <div className="space-y-3">
              {assignments.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-400">
                  No pending assignments. All evaluations are complete!
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-500">Select a pending assignment to evaluate:</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {assignments.map(a => (
                      <button
                        key={a.id}
                        onClick={() => setSelected(a)}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm hover:border-blue-300 hover:bg-blue-50 transition-colors"
                      >
                        <p className="text-sm font-semibold text-slate-900 truncate">{a.poster?.title ?? '—'}</p>
                        <p className="text-xs text-slate-400 mt-0.5">Evaluator: {a.evaluator?.fullName ?? '—'}</p>
                        <p className="text-xs text-slate-400">Assigned: {a.assignedAt ? new Date(a.assignedAt).toLocaleDateString() : '—'}</p>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : done ? (
            <div className="rounded-xl border border-green-200 bg-green-50 px-6 py-10 text-center space-y-3">
              <p className="text-2xl">🎉</p>
              <p className="text-base font-semibold text-green-800">Evaluation submitted successfully!</p>
              <Button variant="primary" onClick={load}>Evaluate Another</Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>← Back to list</Button>
              {criteria.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-5 text-sm text-amber-700">
                  No evaluation criteria found. Please add criteria first.
                </div>
              ) : (
                <ScoreForm
                  assignment={selected}
                  criteria={criteria}
                  onDone={() => setDone(true)}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
