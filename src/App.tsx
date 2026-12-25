import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { lazy, Suspense } from 'react'
import AppLayout from './components/AppLayout'
import ComingSoonPage from './pages/ComingSoonPage'
import FinancePage from './pages/FinancePage'
import HabitsPage from './pages/HabitsPage'
import OverviewPage from './pages/OverviewPage'
import TasksPage from './pages/TasksPage'

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route
            path="/analytics"
            element={(
              <Suspense fallback={<div className="py-12 text-center text-sm text-zinc-500">Loading analytics…</div>}>
                <AnalyticsPage />
              </Suspense>
            )}
          />
          <Route path="/settings" element={<ComingSoonPage section="Settings" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
