import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ProductionPlanning from './pages/ProductionPlanning';
import Handover from './pages/Handover';
import LeatheIn_House from './pages/LeatheIn_House';
import MaterialsIn_House from './pages/MaterialsIn_House';
import PackingMaterial_InHouse from './pages/PackingMaterial_InHouse';
import CuttingCom_Date from './pages/CuttingCom_Date';
import FabricationComplete from './pages/FabricationComplete';
import QAComplete from './pages/QAComplete';
import DayNeeds from './pages/DayNeeds';
import StitchingCom_Date from './pages/StitchingCom_Date';
import CleaningCom_Date from './pages/CleaningCom_Date';
import ShippedReady from './pages/ShippedReady';
import Settings from './pages/Settings';

import ProtectedRoute from './components/ProtectedRoute';


function App() {
  useEffect(() => {
    if (!localStorage.getItem('pcb_users')) {
      localStorage.setItem('pcb_users', JSON.stringify([
        { id: 'admin', name: 'Admin User', password: 'admin123', role: 'ADMIN', accessPages: [] },
        { id: 'user', name: 'Employee 1', password: 'user123', role: 'USER', accessPages: [] }
      ]));
    }
    if (!localStorage.getItem('pcb_settings')) {
      localStorage.setItem('pcb_settings', JSON.stringify({
        groupHeads: ['IT', 'HR', 'Finance', 'Operations', 'Marketing'],
        paymentModes: ['Cash', 'Cheque', 'Bank Transfer', 'Online Payment'],
        lastSerialNumber: 0
      }));
    }
    if (!localStorage.getItem('pcb_credits')) localStorage.setItem('pcb_credits', JSON.stringify([]));
    if (!localStorage.getItem('pcb_expenses')) localStorage.setItem('pcb_expenses', JSON.stringify([]));
    if (!localStorage.getItem('pcb_ledger')) localStorage.setItem('pcb_ledger', JSON.stringify([]));
    if (!localStorage.getItem('pcb_leads')) localStorage.setItem('pcb_leads', JSON.stringify([]));
  }, []);

  return (
    <div className="gradient-bg min-h-screen">
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="production-planning" element={<ProductionPlanning />} />
            <Route path="handover" element={<Handover />} />
            <Route path="leathe-in-house" element={<LeatheIn_House />} />
            <Route path="materials-in-house" element={<MaterialsIn_House />} />
            <Route path="packing-material-in-house" element={<PackingMaterial_InHouse />} />
            <Route path="cutting-com-date" element={<CuttingCom_Date />} />
            <Route path="fabrication-complete" element={<FabricationComplete />} />
            <Route path="qa-complete" element={<QAComplete />} />
            <Route path="day-needs" element={<DayNeeds />} />
            <Route path="stitching-com-date" element={<StitchingCom_Date />} />
            <Route path="cleaning-com-date" element={<CleaningCom_Date />} />
            <Route path="shipped-ready" element={<ShippedReady />} />
            <Route path="settings" element={<Settings />} />

          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;