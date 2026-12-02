// Status badge pill – color by value
const COLORS = {
  PENDING:    'bg-amber-100 text-amber-700 border-amber-200',
  EVALUATED:  'bg-green-100 text-green-700 border-green-200',
  SUBMITTED:  'bg-blue-100 text-blue-700 border-blue-200',
  UNDER_REVIEW: 'bg-purple-100 text-purple-700 border-purple-200',
  ACCEPTED:   'bg-green-100 text-green-700 border-green-200',
  REJECTED:   'bg-red-100 text-red-700 border-red-200',
};

export default function Badge({ status }) {
  const cls = COLORS[status?.toUpperCase()] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}
