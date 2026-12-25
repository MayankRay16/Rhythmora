import { BrowserRouter, Route, Routes } from 'react-router'
import { lazy, Suspense } from 'react'
import AppLayout from './components/AppLayout'
import FinancePage from './pages/FinancePage'
import HabitsPage from './pages/HabitsPage'
import OverviewPage from './pages/OverviewPage'
import NotFoundPage from './pages/NotFoundPage'
import SettingsPage from './pages/SettingsPage'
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
              <Suspense fallback={<div className="py-12 text-center text-sm text-zinc-400">Loading analytics…</div>}>
                <AnalyticsPage />
              </Suspense>
            )}
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
