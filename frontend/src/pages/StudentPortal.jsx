import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import { getPosters } from '../services/posterService';
import { extractError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StudentPortal() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    getPosters()
      .then(setPosters)
      .catch(ex => setErr(extractError(ex)))
      .finally(() => setLoading(false));
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Portal"
        subtitle="View all submitted research posters and their evaluation status"
        actions={
          <Button variant="secondary" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        }
      />

      {/* Info banner */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-4 flex items-start gap-3">
        <span className="text-xl mt-0.5">🎓</span>
        <div>
          <p className="text-sm font-semibold text-blue-800">Student Area</p>
          <p className="text-xs text-blue-600 mt-0.5">
            Browse submitted posters and their current evaluation status.
            Use the <strong>Posters</strong> page in the sidebar to submit a new poster.
          </p>
        </div>
      </div>

      <ErrorAlert message={err} onDismiss={() => setErr('')} />

      {loading ? <Spinner /> : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Research Posters</h2>
            <span className="text-xs text-slate-400">{posters.length} poster{posters.length !== 1 ? 's' : ''}</span>
          </div>
          {posters.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-slate-400">No posters submitted yet.</p>
              <Button variant="primary" size="sm" className="mt-4" onClick={() => navigate('/student/posters')}>
                Submit a Poster
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {posters.map(p => (
                <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{p.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {p.authorName && <span>By {p.authorName}</span>}
                      {p.department && <span className="ml-2 text-slate-300">·</span>}
                      {p.department && <span className="ml-2">{p.department}</span>}
                    </p>
                  </div>
                  <Badge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="primary" onClick={() => navigate('/student/posters')}>
          Go to Posters →
        </Button>
        <Button variant="secondary" onClick={() => navigate('/student/rankings')}>
          View Rankings
        </Button>
      </div>
    </div>
  );
}
