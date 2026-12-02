import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import { getEvaluators, createEvaluator } from '../services/evaluatorService';
import { getEvaluatorSummary } from '../services/assignmentService';
import { extractError } from '../services/api';

// Backend Evaluator fields: id, fullName, email, department, expertise

function CreateEvaluatorModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ fullName: '', email: '', department: '', expertise: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim())  e.fullName  = 'Full name is required.';
    if (!form.email.trim())     e.email     = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.department.trim()) e.department = 'Department is required.';
    if (!form.expertise.trim())  e.expertise  = 'Expertise is required.';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setErr('');
    try {
      const ev = await createEvaluator({
        fullName:   form.fullName.trim(),
        email:      form.email.trim(),
        department: form.department.trim(),
        expertise:  form.expertise.trim(),
      });
      onCreated(ev);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <Modal title="Register New Evaluator" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />
        <FormField label="Full Name" id="ev-fullName" required
          value={form.fullName} onChange={set('fullName')} error={fieldErrors.fullName} />
        <FormField label="Email" id="ev-email" type="email" required
          value={form.email} onChange={set('email')} error={fieldErrors.email} />
        <FormField label="Department" id="ev-department" required
          value={form.department} onChange={set('department')} error={fieldErrors.department} />
        <FormField label="Expertise" id="ev-expertise" required
          placeholder="e.g. Machine Learning, Bioinformatics"
          value={form.expertise} onChange={set('expertise')} error={fieldErrors.expertise} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>Register</Button>
        </div>
      </form>
    </Modal>
  );
}

function EvaluatorDetailModal({ evaluator, onClose }) {
  const [summary, setSummary] = useState(null);
  const [loadingSum, setLoadingSum] = useState(true);

  useEffect(() => {
    getEvaluatorSummary(evaluator.id)
      .then(setSummary)
      .catch(() => setSummary(null))
      .finally(() => setLoadingSum(false));
  }, [evaluator.id]);

  return (
    <Modal title="Evaluator Details" onClose={onClose}>
      <dl className="space-y-3">
        {[
          ['ID',         `#${evaluator.id}`],
          ['Full Name',  evaluator.fullName  ?? '—'],
          ['Email',      evaluator.email     ?? '—'],
          ['Department', evaluator.department ?? '—'],
          ['Expertise',  evaluator.expertise  ?? '—'],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt>
            <dd className="mt-0.5 text-sm text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Assignment Summary</p>
        {loadingSum ? <Spinner size="sm" /> : summary ? (
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ['Total',     summary.totalAssignments,     'text-slate-900'],
              ['Pending',   summary.pendingAssignments,   'text-amber-600'],
              ['Evaluated', summary.evaluatedAssignments, 'text-green-600'],
            ].map(([k, v, color]) => (
              <div key={k} className="rounded-lg bg-slate-50 border border-slate-100 py-3">
                <p className="text-xs text-slate-400">{k}</p>
                <p className={`text-xl font-bold ${color}`}>{v ?? '—'}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Summary not available.</p>
        )}
      </div>
    </Modal>
  );
}

export default function Evaluators() {
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);

  useEffect(() => {
    getEvaluators()
      .then(setEvaluators)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = evaluators.filter(e => {
    const q = search.toLowerCase();
    return (
      e.fullName?.toLowerCase().includes(q) ||
      e.email?.toLowerCase().includes(q) ||
      e.department?.toLowerCase().includes(q) ||
      e.expertise?.toLowerCase().includes(q)
    );
  });

  const columns = [
    { key: 'id',         label: 'ID',         render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span> },
    { key: 'fullName',   label: 'Name',        render: r => <span className="font-medium text-slate-900">{r.fullName ?? '—'}</span> },
    { key: 'email',      label: 'Email',       render: r => <span className="text-slate-600">{r.email ?? '—'}</span> },
    { key: 'department', label: 'Department',  render: r => r.department || '—' },
    { key: 'expertise',  label: 'Expertise',   render: r => r.expertise  || '—' },
    {
      key: 'actions', label: '',
      render: r => <Button size="sm" variant="ghost" onClick={() => setDetailTarget(r)}>View</Button>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Evaluators"
        subtitle="Faculty members assigned to evaluate posters"
        actions={<Button variant="primary" onClick={() => setCreateOpen(true)}>+ Register Evaluator</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />
      <input
        type="search" placeholder="Search by name, email, department or expertise…"
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-80 rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
      {loading ? <Spinner /> : (
        <DataTable columns={columns} data={filtered} emptyMessage="No evaluators found." />
      )}
      {createOpen && (
        <CreateEvaluatorModal
          onClose={() => setCreateOpen(false)}
          onCreated={ev => { setEvaluators(es => [...es, ev]); setCreateOpen(false); }}
        />
      )}
      {detailTarget && (
        <EvaluatorDetailModal evaluator={detailTarget} onClose={() => setDetailTarget(null)} />
      )}
    </div>
  );
}
