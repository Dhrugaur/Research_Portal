// Stat summary card
export default function StatCard({ icon, label, value, accent = false }) {
  return (
    <div
      className={`flex items-center gap-4 rounded-xl border p-5 shadow-sm ${
        accent
          ? 'border-blue-500 bg-blue-600 text-white'
          : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          accent ? 'bg-blue-500/60' : 'bg-blue-50 text-blue-600'
        }`}
      >
        {typeof icon === 'string'
          ? <span className="text-lg leading-none">{icon}</span>
          : icon
        }
      </div>
      <div className="min-w-0">
        <p className={`text-xs font-medium truncate ${accent ? 'text-blue-100' : 'text-slate-500'}`}>
          {label}
        </p>
        <p className="text-2xl font-bold leading-tight tabular-nums">{value ?? '—'}</p>
      </div>
    </div>
  );
}
