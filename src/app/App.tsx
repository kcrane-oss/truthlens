import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import Dashboard from '../pages/Dashboard'
import LiveAnalysis from '../pages/LiveAnalysis'
import ContextSetup from '../pages/ContextSetup'
import SessionReview from '../pages/SessionReview'
import Settings from '../pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="live" element={<LiveAnalysis />} />
          <Route path="context" element={<ContextSetup />} />
          <Route path="sessions" element={<SessionReview />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
