import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Team from './pages/Team';
import TeamMember from './pages/TeamMember';
import Alumni from './pages/Alumni';
import Certificates from './pages/Certificates';
import CertificateVerification from './pages/CertificateVerification';
import Help from './pages/Help';
import Reports from './pages/Reports';
import Magazine from './pages/Magazine';
import PortalLayout from './pages/portal/PortalLayout';
import PortalHome from './pages/portal/PortalHome';
import PortalRegister from './pages/portal/PortalRegister';
import PortalStatus from './pages/portal/PortalStatus';

export default function App() {
  return (
    <Routes>
      {/* Standalone Event Registration Portal — completely separate site shell */}
      <Route path="/event-portal" element={<PortalLayout />}>
        <Route index element={<PortalHome />} />
        <Route path="register" element={<PortalRegister />} />
        <Route path="status" element={<PortalStatus />} />
        <Route path="*" element={<PortalHome />} />
      </Route>

      {/* Main CSI GRIET Chapter Site */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<EventDetail />} />
        <Route path="/team" element={<Team />} />
        <Route path="/team/:id" element={<TeamMember />} />
        <Route path="/alumni" element={<Alumni />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/certificates/verify/:participantId" element={<CertificateVerification />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/magazine" element={<Magazine />} />
        <Route path="/magazine/:issueId" element={<Magazine />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<div className="container empty-state"><h3>Page not found</h3></div>} />
      </Route>
    </Routes>
  );
}
