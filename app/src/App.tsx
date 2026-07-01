import { Routes, Route, Navigate } from 'react-router'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import StormIntelligence from './pages/StormIntelligence'
import PropertyMap from './pages/PropertyMap'
import LeadManager from './pages/LeadManager'
import Analytics from './pages/Analytics'
import SettingsPage from './pages/SettingsPage'
import RoofScope from './pages/RoofScope'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/storm-intelligence" element={<StormIntelligence />} />
        <Route path="/property-map" element={<PropertyMap />} />
        <Route path="/lead-manager" element={<LeadManager />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/roof-scope" element={<RoofScope />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
