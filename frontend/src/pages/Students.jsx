import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import { getStudents, createStudent } from '../services/studentService';
import { extractError } from '../services/api';

// Backend Student fields: id, fullName, email, studentNumber, department

function CreateStudentModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ fullName: '', email: '', studentNumber: '', department: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim())      e.fullName      = 'Full name is required.';
    if (!form.email.trim())         e.email         = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.studentNumber.trim()) e.studentNumber = 'Student number is required.';
    if (!form.department.trim())    e.department    = 'Department is required.';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setErr('');
    try {
      // Send exactly the field names the backend expects
      const s = await createStudent({
        fullName:      form.fullName.trim(),
        email:         form.email.trim(),
        studentNumber: form.studentNumber.trim(),
        department:    form.department.trim(),
      });
      onCreated(s);
    } catch (ex) {
      setErr(extractError(ex));
    } finally {
      setLoading(false);
    }
  };

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <Modal title="Register New Student" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={err} onDismiss={() => setErr('')} />
        <FormField label="Full Name" id="s-fullName" required
          value={form.fullName} onChange={set('fullName')} error={fieldErrors.fullName} />
        <FormField label="Email" id="s-email" type="email" required
          value={form.email} onChange={set('email')} error={fieldErrors.email} />
        <FormField label="Student Number" id="s-studentNumber" required
          placeholder="e.g. STU2024001"
          value={form.studentNumber} onChange={set('studentNumber')} error={fieldErrors.studentNumber} />
        <FormField label="Department" id="s-department" required
          value={form.department} onChange={set('department')} error={fieldErrors.department} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={loading}>Register</Button>
        </div>
      </form>
    </Modal>
  );
}

function StudentDetailModal({ student, onClose }) {
  return (
    <Modal title="Student Details" onClose={onClose}>
      <dl className="space-y-3">
        {[
          ['ID',             `#${student.id}`],
          ['Full Name',      student.fullName ?? '—'],
          ['Email',          student.email    ?? '—'],
          ['Student Number', student.studentNumber ?? '—'],
          ['Department',     student.department ?? '—'],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt>
            <dd className="mt-0.5 text-sm text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);

  useEffect(() => {
    getStudents()
      .then(setStudents)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return (
      s.fullName?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.department?.toLowerCase().includes(q) ||
      s.studentNumber?.toLowerCase().includes(q)
    );
  });

  const columns = [
    { key: 'id',            label: 'ID',             render: r => <span className="font-mono text-xs text-slate-400">#{r.id}</span> },
    { key: 'fullName',      label: 'Name',           render: r => <span className="font-medium text-slate-900">{r.fullName ?? '—'}</span> },
    { key: 'studentNumber', label: 'Student No.',    render: r => <span className="font-mono text-xs text-slate-500">{r.studentNumber ?? '—'}</span> },
    { key: 'email',         label: 'Email',          render: r => <span className="text-slate-600">{r.email ?? '—'}</span> },
    { key: 'department',    label: 'Department',     render: r => r.department || '—' },
    {
      key: 'actions', label: '',
      render: r => <Button size="sm" variant="ghost" onClick={() => setDetailTarget(r)}>View</Button>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Students"
        subtitle="Registered students in the portal"
        actions={<Button variant="primary" onClick={() => setCreateOpen(true)}>+ Register Student</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />
      <input
        type="search" placeholder="Search by name, email, student number or department…"
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-80 rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
      {loading ? <Spinner /> : (
        <DataTable columns={columns} data={filtered} emptyMessage="No students found." />
      )}
      {createOpen && (
        <CreateStudentModal
          onClose={() => setCreateOpen(false)}
          onCreated={s => { setStudents(ss => [...ss, s]); setCreateOpen(false); }}
        />
      )}
      {detailTarget && (
        <StudentDetailModal student={detailTarget} onClose={() => setDetailTarget(null)} />
      )}
    </div>
  );
}
