import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AppLayout from './components/AppLayout'
import ComingSoonPage from './pages/ComingSoonPage'
import OverviewPage from './pages/OverviewPage'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/tasks" element={<ComingSoonPage section="Tasks" />} />
          <Route path="/finance" element={<ComingSoonPage section="Finance" />} />
          <Route path="/habits" element={<ComingSoonPage section="Habits" />} />
          <Route path="/analytics" element={<ComingSoonPage section="Analytics" />} />
          <Route path="/settings" element={<ComingSoonPage section="Settings" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
