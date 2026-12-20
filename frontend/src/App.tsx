import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/common/Layout';
import { Role } from './types';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

import { PassengerDashboard } from './pages/PassengerDashboard';
import { TrackBaggagePage } from './pages/TrackBaggagePage';
import { ReportMissingPage } from './pages/ReportMissingPage';
import { AirportAuthorityPage } from './pages/AirportAuthorityPage';

import { StaffDashboard } from './pages/StaffDashboard';
import { ScannerSimulatorPage } from './pages/ScannerSimulatorPage';
import { AnomaliesPage } from './pages/AnomaliesPage';
import { IncidentsPage } from './pages/IncidentsPage';

import { OperationsDashboard } from './pages/OperationsDashboard';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { SimulationLabPage } from './pages/SimulationLabPage';
import { BottlenecksPage } from './pages/BottlenecksPage';

import { AdminDashboard } from './pages/AdminDashboard';
import { AuditLogsPage } from './pages/AuditLogsPage';

interface RequireAuthProps {
  children: JSX.Element;
  allowedRoles?: Role[];
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 text-sm">Validating session...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const AppRoutes: React.FC = () => {
  return (
    <Layout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Passenger Routes */}
        <Route
          path="/passenger/dashboard"
          element={
            <RequireAuth allowedRoles={['ROLE_PASSENGER']}>
              <PassengerDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/passenger/baggage"
          element={
            <RequireAuth allowedRoles={['ROLE_PASSENGER']}>
              <PassengerDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/passenger/baggage/:id"
          element={
            <RequireAuth allowedRoles={['ROLE_PASSENGER']}>
              <TrackBaggagePage />
            </RequireAuth>
          }
        />
        <Route
          path="/passenger/report-missing"
          element={
            <RequireAuth allowedRoles={['ROLE_PASSENGER']}>
              <ReportMissingPage />
            </RequireAuth>
          }
        />
        <Route
          path="/passenger/airport-contacts"
          element={
            <RequireAuth allowedRoles={['ROLE_PASSENGER', 'ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <AirportAuthorityPage />
            </RequireAuth>
          }
        />

        {/* Ground Staff Routes */}
        <Route
          path="/staff/dashboard"
          element={
            <RequireAuth allowedRoles={['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <StaffDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/staff/scanner"
          element={
            <RequireAuth allowedRoles={['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <ScannerSimulatorPage />
            </RequireAuth>
          }
        />
        <Route
          path="/staff/baggage"
          element={
            <RequireAuth allowedRoles={['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <StaffDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/staff/anomalies"
          element={
            <RequireAuth allowedRoles={['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <AnomaliesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/staff/incidents"
          element={
            <RequireAuth allowedRoles={['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER']}>
              <IncidentsPage />
            </RequireAuth>
          }
        />

        {/* Operations Manager Routes */}
        <Route
          path="/operations/dashboard"
          element={
            <RequireAuth allowedRoles={['ROLE_OPERATIONS_MANAGER']}>
              <OperationsDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/operations/digital-twin"
          element={
            <RequireAuth allowedRoles={['ROLE_OPERATIONS_MANAGER']}>
              <DigitalTwinPage />
            </RequireAuth>
          }
        />
        <Route
          path="/operations/simulation"
          element={
            <RequireAuth allowedRoles={['ROLE_OPERATIONS_MANAGER']}>
              <SimulationLabPage />
            </RequireAuth>
          }
        />
        <Route
          path="/operations/bottlenecks"
          element={
            <RequireAuth allowedRoles={['ROLE_OPERATIONS_MANAGER']}>
              <BottlenecksPage />
            </RequireAuth>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <RequireAuth allowedRoles={['ROLE_ADMIN']}>
              <AdminDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <RequireAuth allowedRoles={['ROLE_ADMIN']}>
              <AuditLogsPage />
            </RequireAuth>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
