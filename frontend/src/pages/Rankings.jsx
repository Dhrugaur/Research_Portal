import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Button from '../components/Button';
import { getRankings } from '../services/rankingService';
import { extractError } from '../services/api';

export default function Rankings() {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    getRankings()
      .then(setRankings)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Rankings"
        subtitle="Posters ranked by average weighted score"
        actions={<Button variant="secondary" onClick={load} size="sm">↻ Refresh</Button>}
      />
      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {loading ? <Spinner /> : err ? null : rankings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-400">
          No rankings yet. Submit and evaluate posters to see rankings.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Rank', 'Poster', 'Average Score'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankings.map((r, i) => (
                <tr key={i} className={r.rank <= 3 ? 'bg-blue-50/40' : 'hover:bg-slate-50/50'}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{MEDAL[r.rank] ?? ''}</span>
                      <span className={`font-bold ${r.rank === 1 ? 'text-yellow-600' : r.rank === 2 ? 'text-slate-500' : r.rank === 3 ? 'text-amber-600' : 'text-slate-400'}`}>
                        #{r.rank}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-medium text-slate-900">{r.title ?? r.posterTitle ?? '—'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {Number(r.averageScore ?? 0).toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
