import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const PAGE_TITLES = {
  '/admin':             'Dashboard',
  '/admin/posters':     'Posters',
  '/admin/students':    'Students',
  '/admin/evaluators':  'Evaluators',
  '/admin/criteria':    'Evaluation Criteria',
  '/admin/assignments': 'Assignments',
  '/admin/evaluation':  'Evaluation',
  '/admin/rankings':    'Rankings',
  '/admin/summary':     'Evaluator Summary',
  '/student':           'Student Portal',
  '/student/posters':   'Posters',
  '/student/rankings':  'Results & Rankings',
  '/evaluator':            'Evaluator Portal',
  '/evaluator/evaluation': 'Evaluate Posters',
  '/evaluator/summary':    'My Summary',
  '/posters':           'Posters',
  '/students':          'Students',
  '/evaluators':        'Evaluators',
  '/criteria':          'Evaluation Criteria',
  '/assignments':       'Assignments',
  '/evaluation':        'Evaluation',
  '/rankings':          'Rankings',
  '/summary':           'Evaluator Summary',
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const title = PAGE_TITLES[pathname] ?? 'Research Portal';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onMenuToggle={() => setSidebarOpen(o => !o)} pageTitle={title} />

        <main className="flex-1 overflow-y-auto p-5 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
