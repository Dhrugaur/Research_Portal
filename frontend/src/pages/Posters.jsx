import { useEffect, useState, useCallback } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import { getPosters, createPoster, updatePosterStatus, deletePoster } from '../services/posterService';
import { extractError } from '../services/api';

// Backend Poster fields: id, title, abstractText, authorName, department, status
// NOTE: Poster has NO student foreign key. It stores authorName and department directly.

const STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED'];

// ── Create Poster modal ──────────────────────────────────────────────────────
function CreatePosterModal({ onClose, onCreated, allowStatusSelect = true }) {
  const [form, setForm] = useState({
    title: '', abstractText: '', authorName: '', department: '', status: 'SUBMITTED',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.title.trim())       e.title      = 'Title is required.';
    if (!form.authorName.trim())  e.authorName = 'Author name is required.';
    if (!form.department.trim())  e.department = 'Department is required.';
    if (!form.abstractText.trim()) e.abstractText = 'Abstract is required.';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setErr('');
    try {
      const payload = {
        title:        form.title.trim(),
        abstractText: form.abstractText.trim(),
        authorName:   form.authorName.trim(),
        department:   form.department.trim(),
      };
      if (allowStatusSelect) {
        payload.status = form.status;
      }
      const poster = await createPoster(payload);
      onCreated(poster);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <Modal title="Submit New Poster" onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />

        <FormField label="Title" id="p-title" required
          placeholder="e.g. Advances in Quantum Computing"
          value={form.title} onChange={set('title')} error={fieldErrors.title} />

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Author Name" id="p-authorName" required
            placeholder="e.g. Alice Johnson"
            value={form.authorName} onChange={set('authorName')} error={fieldErrors.authorName} />
          <FormField label="Department" id="p-department" required
            placeholder="e.g. Computer Science"
            value={form.department} onChange={set('department')} error={fieldErrors.department} />
        </div>

        <FormField label="Abstract" id="p-abstractText" as="textarea" required
          placeholder="Brief description of the research poster…"
          value={form.abstractText} onChange={set('abstractText')} error={fieldErrors.abstractText} />

        {allowStatusSelect && (
          <FormField label="Initial Status" id="p-status" as="select"
            value={form.status} onChange={set('status')}>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </FormField>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>Submit Poster</Button>
        </div>
      </form>
    </Modal>
  );
}

// ── Status update modal ──────────────────────────────────────────────────────
function StatusModal({ poster, onClose, onUpdated }) {
  const [status, setStatus] = useState(poster.status ?? 'SUBMITTED');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setErr('');
    try {
      const updated = await updatePosterStatus(poster.id, status);
      onUpdated(updated);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Update Status" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />
        <p className="text-sm text-slate-600">
          Poster: <span className="font-semibold text-slate-900">{poster.title}</span>
        </p>
        <FormField label="New Status" id="p-status" as="select"
          value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>Update</Button>
        </div>
      </form>
    </Modal>
  );
}

// ── Detail modal ─────────────────────────────────────────────────────────────
function PosterDetailModal({ poster, onClose }) {
  return (
    <Modal title="Poster Details" onClose={onClose} wide>
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Title</p>
          <p className="mt-1 text-base font-semibold text-slate-900">{poster.title}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Abstract</p>
          <p className="mt-1 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {poster.abstractText?.trim()
              ? poster.abstractText
              : <span className="italic text-slate-400">No abstract provided.</span>
            }
          </p>
        </div>
        <div className="flex flex-wrap gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Author</p>
            <p className="mt-1 text-sm text-slate-900">{poster.authorName ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Department</p>
            <p className="mt-1 text-sm text-slate-900">{poster.department ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Status</p>
            <div className="mt-1"><Badge status={poster.status} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">ID</p>
            <p className="mt-1 text-sm font-mono text-slate-500">#{poster.id}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function Posters({ allowManage = true }) {
  const [posters, setPosters]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [err, setErr]                 = useState('');
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [createOpen, setCreateOpen]   = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleting, setDeleting]       = useState(null);

  const load = useCallback(() => {
    setLoading(true); setErr('');
    getPosters()
      .then(setPosters)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const filtered = posters.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      p.title?.toLowerCase().includes(q) ||
      p.authorName?.toLowerCase().includes(q) ||
      p.department?.toLowerCase().includes(q);
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleDelete = async id => {
    if (!window.confirm('Delete this poster? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await deletePoster(id);
      setPosters(ps => ps.filter(p => p.id !== id));
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setDeleting(null);
    }
  };

  const columns = [
    {
      key: 'id', label: 'ID',
      render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span>,
    },
    {
      key: 'title', label: 'Title',
      render: r => (
        <button
          onClick={() => setDetailTarget(r)}
          className="font-medium text-slate-900 hover:text-blue-600 text-left transition-colors"
        >
          {r.title}
        </button>
      ),
    },
    {
      key: 'authorName', label: 'Author',
      render: r => <span className="text-slate-600">{r.authorName ?? '—'}</span>,
    },
    {
      key: 'department', label: 'Department',
      render: r => <span className="text-slate-500 text-xs">{r.department ?? '—'}</span>,
    },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setDetailTarget(r)}>View</Button>
          {allowManage && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setStatusTarget(r)}>Status</Button>
              <Button size="sm" variant="danger" loading={deleting === r.id} onClick={() => handleDelete(r.id)}>
                Delete
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Posters"
        subtitle={`${posters.length} poster${posters.length !== 1 ? 's' : ''} submitted`}
        actions={<Button variant="primary" onClick={() => setCreateOpen(true)}>+ Submit Poster</Button>}
      />

      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {/* Search & filter toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Search by title, author or department…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 w-72"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <Button variant="secondary" size="sm" onClick={load}>↻ Refresh</Button>
        {filtered.length > 0 && (
          <span className="ml-auto text-xs text-slate-400">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          emptyMessage={
            search || filterStatus !== 'ALL'
              ? 'No posters match your search or filter.'
              : 'No posters yet. Click "+ Submit Poster" to add one.'
          }
        />
      )}

      {createOpen && (
        <CreatePosterModal
          allowStatusSelect={allowManage}
          onClose={() => setCreateOpen(false)}
          onCreated={p => { setPosters(ps => [p, ...ps]); setCreateOpen(false); }}
        />
      )}
      {allowManage && statusTarget && (
        <StatusModal
          poster={statusTarget}
          onClose={() => setStatusTarget(null)}
          onUpdated={updated => {
            setPosters(ps => ps.map(p => p.id === updated.id ? updated : p));
            setStatusTarget(null);
          }}
        />
      )}
      {detailTarget && (
        <PosterDetailModal poster={detailTarget} onClose={() => setDetailTarget(null)} />
      )}
    </div>
  );
}
