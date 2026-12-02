import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, getRoleHomePath } from './context/AuthContext';
import RequireRole      from './components/RequireRole';
import AppLayout        from './layouts/AppLayout';
import LandingPage      from './pages/LandingPage';
import AuthPage         from './pages/AuthPage';
import StudentPortal    from './pages/StudentPortal';
import EvaluatorPortal  from './pages/EvaluatorPortal';
import Dashboard        from './pages/Dashboard';
import Posters          from './pages/Posters';
import Students         from './pages/Students';
import Evaluators       from './pages/Evaluators';
import Criteria         from './pages/Criteria';
import Assignments      from './pages/Assignments';
import Evaluation       from './pages/Evaluation';
import Rankings         from './pages/Rankings';
import EvaluatorSummary from './pages/EvaluatorSummary';

function RoleFallbackRedirect() {
  const { session, role, loading } = useAuth();
  if (loading) return null;
  if (!session || !role) return <Navigate to="/" replace />;
  return <Navigate to={getRoleHomePath(role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public role-selection landing & role-specific auth pages ── */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login/:role" element={<AuthPage />} />

          {/* ── Student routes ── */}
          <Route element={<RequireRole allowedRole="student" />}>
            <Route element={<AppLayout />}>
              <Route path="student"          element={<StudentPortal />} />
              <Route path="student/posters"  element={<Posters allowManage={false} />} />
              <Route path="student/rankings" element={<Rankings />} />
            </Route>
          </Route>

          {/* ── Evaluator routes ── */}
          <Route element={<RequireRole allowedRole="evaluator" />}>
            <Route element={<AppLayout />}>
              <Route path="evaluator"            element={<EvaluatorPortal />} />
              <Route path="evaluator/evaluation" element={<Evaluation />} />
              <Route path="evaluator/summary"    element={<EvaluatorSummary />} />
            </Route>
          </Route>

          {/* ── Admin routes (and guarded legacy bare paths) ── */}
          <Route element={<RequireRole allowedRole="admin" />}>
            <Route element={<AppLayout />}>
              <Route path="admin"             element={<Dashboard />} />
              <Route path="admin/posters"     element={<Posters />} />
              <Route path="admin/students"    element={<Students />} />
              <Route path="admin/evaluators"  element={<Evaluators />} />
              <Route path="admin/criteria"    element={<Criteria />} />
              <Route path="admin/assignments" element={<Assignments />} />
              <Route path="admin/evaluation"  element={<Evaluation />} />
              <Route path="admin/rankings"    element={<Rankings />} />
              <Route path="admin/summary"     element={<EvaluatorSummary />} />

              <Route path="posters"     element={<Posters />} />
              <Route path="students"    element={<Students />} />
              <Route path="evaluators"  element={<Evaluators />} />
              <Route path="criteria"    element={<Criteria />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="evaluation"  element={<Evaluation />} />
              <Route path="rankings"    element={<Rankings />} />
              <Route path="summary"     element={<EvaluatorSummary />} />
            </Route>
          </Route>

          {/* ── Fallback for unknown routes ── */}
          <Route path="*" element={<RoleFallbackRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
