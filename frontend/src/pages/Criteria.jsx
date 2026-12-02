import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import {
  getCriteria, createCriterion, updateCriterion, deleteCriterion,
} from '../services/criteriaService';
import { extractError } from '../services/api';

const EMPTY_FORM = { name: '', description: '', maxMarks: '', weightage: '' };

function CriterionModal({ initial, onClose, onSaved }) {
  const isEdit = !!initial;
  const [form, setForm] = useState(initial
    ? { name: initial.name, description: initial.description || '', maxMarks: initial.maxMarks, weightage: initial.weightage }
    : EMPTY_FORM
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.maxMarks || isNaN(form.maxMarks) || Number(form.maxMarks) <= 0)
      e.maxMarks = 'Enter a positive number.';
    if (!form.weightage || isNaN(form.weightage) || Number(form.weightage) <= 0)
      e.weightage = 'Enter a positive number.';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setErr('');
    const payload = { ...form, maxMarks: Number(form.maxMarks), weightage: Number(form.weightage) };
    try {
      const saved = isEdit
        ? await updateCriterion(initial.id, payload)
        : await createCriterion(payload);
      onSaved(saved, isEdit);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <Modal title={isEdit ? 'Edit Criterion' : 'Add Criterion'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />
        <FormField label="Name" id="cname" required value={form.name} onChange={set('name')} error={fieldErrors.name} />
        <FormField label="Description" id="cdesc" as="textarea" value={form.description} onChange={set('description')} />
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Max Marks" id="cmax" type="number" min="0" required value={form.maxMarks}
            onChange={set('maxMarks')} error={fieldErrors.maxMarks} />
          <FormField label="Weightage (%)" id="cwt" type="number" min="0" required value={form.weightage}
            onChange={set('weightage')} error={fieldErrors.weightage} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Add Criterion'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Criteria() {
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [modalTarget, setModalTarget] = useState(null); // null=closed, false=create, obj=edit
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    getCriteria()
      .then(setCriteria)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async id => {
    if (!window.confirm('Delete this criterion?')) return;
    setDeleting(id);
    try {
      await deleteCriterion(id);
      setCriteria(cs => cs.filter(c => c.id !== id));
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setDeleting(null);
    }
  };

  const handleSaved = (saved, isEdit) => {
    setCriteria(cs =>
      isEdit ? cs.map(c => c.id === saved.id ? saved : c) : [...cs, saved]
    );
    setModalTarget(null);
  };

  const columns = [
    { key: 'id',          label: 'ID',         render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span> },
    { key: 'name',        label: 'Name',       render: r => <span className="font-medium text-slate-900">{r.name}</span> },
    { key: 'description', label: 'Description',render: r => <span className="text-slate-500 text-xs">{r.description || '—'}</span> },
    { key: 'maxMarks',    label: 'Max Marks',  render: r => <span className="font-semibold text-blue-700">{r.maxMarks}</span> },
    { key: 'weightage',   label: 'Weightage',  render: r => <span className="font-semibold text-slate-700">{r.weightage}%</span> },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setModalTarget(r)}>Edit</Button>
          <Button size="sm" variant="danger" loading={deleting === r.id} onClick={() => handleDelete(r.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Evaluation Criteria"
        subtitle="Criteria used to score research posters"
        actions={<Button variant="primary" onClick={() => setModalTarget(false)}>+ Add Criterion</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />
      {loading ? <Spinner /> : <DataTable columns={columns} data={criteria} emptyMessage="No criteria defined yet." />}

      {modalTarget !== null && (
        <CriterionModal
          initial={modalTarget || undefined}
          onClose={() => setModalTarget(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
