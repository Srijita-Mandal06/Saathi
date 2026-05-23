import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import CallHistory from './pages/CallHistory'
import Alerts from './pages/Alerts'
import ElderProfile from './pages/ElderProfile'
import Medications from './pages/Medications'
import Settings from './pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-cream-100">
        <Sidebar />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/calls"     element={<CallHistory />} />
            <Route path="/alerts"    element={<Alerts />} />
            <Route path="/elder"     element={<ElderProfile />} />
            <Route path="/medicines" element={<Medications />} />
            <Route path="/settings"  element={<Settings />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
