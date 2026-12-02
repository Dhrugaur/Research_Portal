import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import { getAssignments, createAssignment } from '../services/assignmentService';
import { getPosters } from '../services/posterService';
import { getEvaluators } from '../services/evaluatorService';
import { extractError } from '../services/api';

function CreateAssignmentModal({ posters, evaluators, initialPosterId = '', onClose, onCreated }) {
  const [posterId, setPosterId] = useState(initialPosterId ? String(initialPosterId) : '');
  const [evaluatorId, setEvaluatorId] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!posterId) e.posterId = 'Select a poster.';
    if (!evaluatorId) e.evaluatorId = 'Select an evaluator.';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async ev => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true); setErr('');
    try {
      const a = await createAssignment(Number(posterId), Number(evaluatorId));
      onCreated(a);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Create Assignment" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />
        <FormField label="Poster" id="posterId" as="select" required value={posterId}
          onChange={e => setPosterId(e.target.value)} error={fieldErrors.posterId}>
          <option value="">Select poster…</option>
          {posters.map(p => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.status})
            </option>
          ))}
        </FormField>
        <FormField label="Evaluator" id="evaluatorId" as="select" required value={evaluatorId}
          onChange={e => setEvaluatorId(e.target.value)} error={fieldErrors.evaluatorId}>
          <option value="">Select evaluator…</option>
          {evaluators.map(e => <option key={e.id} value={e.id}>{e.fullName}</option>)}
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>Assign</Button>
        </div>
      </form>
    </Modal>
  );
}

function AssignmentTable({ data, label }) {
  const columns = [
    { key: 'id',         label: 'ID',        render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span> },
    { key: 'poster',     label: 'Poster',    render: r => <span className="font-medium text-slate-900">{r.poster?.title ?? '—'}</span> },
    { key: 'evaluator',  label: 'Evaluator', render: r => r.evaluator?.fullName ?? '—' },
    { key: 'assignedAt', label: 'Assigned',  render: r => r.assignedAt ? new Date(r.assignedAt).toLocaleDateString() : '—' },
    { key: 'status',     label: 'Status',    render: r => <Badge status={r.status} /> },
  ];
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{label}</h2>
      <DataTable columns={columns} data={data} emptyMessage={`No ${label.toLowerCase()}.`} />
    </div>
  );
}

export default function Assignments() {
  const [all, setAll] = useState([]);
  const [posters, setPosters] = useState([]);
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedPosterId, setSelectedPosterId] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([getAssignments(), getPosters(), getEvaluators()])
      .then(([a, p, e]) => { setAll(a); setPosters(p); setEvaluators(e); })
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const assignedPosterIds = new Set(all.map(a => a.poster?.id).filter(Boolean));
  const unassignedPosters = posters.filter(
    p => p.status === 'SUBMITTED' && !assignedPosterIds.has(p.id)
  );
  const pending   = all.filter(a => a.status === 'PENDING');
  const evaluated = all.filter(a => a.status === 'EVALUATED');

  const openAssignModal = (posterId = '') => {
    setSelectedPosterId(posterId);
    setCreateOpen(true);
  };

  const unassignedColumns = [
    { key: 'id',         label: 'ID',         render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span> },
    { key: 'title',      label: 'Poster',     render: r => <span className="font-medium text-slate-900">{r.title}</span> },
    { key: 'authorName', label: 'Author',     render: r => r.authorName ?? '—' },
    { key: 'department', label: 'Department', render: r => <span className="text-xs text-slate-500">{r.department ?? '—'}</span> },
    { key: 'status',     label: 'Status',     render: r => <Badge status={r.status} /> },
    {
      key: 'actions', label: '',
      render: r => (
        <Button size="sm" variant="primary" onClick={() => openAssignModal(r.id)}>
          Assign Evaluator
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        subtitle="Assign evaluators to submitted posters and track evaluation status"
        actions={<Button variant="primary" onClick={() => openAssignModal('')}>+ Create Assignment</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />
      {loading ? <Spinner /> : (
        <>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">
                Unassigned Submitted Posters ({unassignedPosters.length})
              </h2>
            </div>
            <DataTable
              columns={unassignedColumns}
              data={unassignedPosters}
              emptyMessage="All submitted posters have been assigned."
            />
          </div>
          <AssignmentTable data={pending} label="Pending Assignments" />
          <AssignmentTable data={evaluated} label="Evaluated Assignments" />
        </>
      )}
      {createOpen && (
        <CreateAssignmentModal
          posters={posters}
          evaluators={evaluators}
          initialPosterId={selectedPosterId}
          onClose={() => setCreateOpen(false)}
          onCreated={a => { setAll(as => [a, ...as]); setCreateOpen(false); }}
        />
      )}
    </div>
  );
}
