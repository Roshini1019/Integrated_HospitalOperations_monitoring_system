import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DashboardOverview from './pages/modules/DashboardOverview';
import QueueModule from './pages/modules/QueueModule';
import EMRModule from './pages/modules/EMRModule';
import BedModule from './pages/modules/BedModule';
import PharmacyModule from './pages/modules/PharmacyModule';
import StaffModule from './pages/modules/StaffModule';
import EmergencyModule from './pages/modules/EmergencyModule';
import RuralModule from './pages/modules/RuralModule';
import AIModule from './pages/modules/AIModule';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />}>
          <Route index element={<DashboardOverview />} />
          <Route path="queue" element={<QueueModule />} />
          <Route path="emr" element={<EMRModule />} />
          <Route path="beds" element={<BedModule />} />
          <Route path="pharmacy" element={<PharmacyModule />} />
          <Route path="staff" element={<StaffModule />} />
          <Route path="emergency" element={<EmergencyModule />} />
          <Route path="rural" element={<RuralModule />} />
          <Route path="ai" element={<AIModule />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
