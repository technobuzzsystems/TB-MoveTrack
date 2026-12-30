import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { DriverLayout } from './components/DriverLayout';
import { CustomerLayout } from './components/CustomerLayout';

// Admin Pages
import { Dashboard } from './pages/Dashboard';
import { NearbyRadar } from './pages/NearbyRadar';
import { VehiclesPage } from './pages/VehiclesPage';
import { DriversPage } from './pages/DriversPage';
import { PartiesPage } from './pages/PartiesPage';
import { ShipmentsPage } from './pages/ShipmentsPage';
import { TripsPage } from './pages/TripsPage';
import { CompliancePage } from './pages/CompliancePage';
import { InvoicesPage } from './pages/InvoicesPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { LoginPage } from './pages/LoginPage';

// Driver Pages
import { DriverDutyPage } from './pages/DriverDutyPage';
import { DriverTripsPage } from './pages/DriverTripsPage';
import { DriverExpensesPage } from './pages/DriverExpensesPage';
import { DriverPodPage } from './pages/DriverPodPage';
import { DriverProfilePage } from './pages/DriverProfilePage';

// Customer / Party Pages
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerBookingPage } from './pages/CustomerBookingPage';
import { CustomerInvoicesPage } from './pages/CustomerInvoicesPage';
import { CustomerLedgerPage } from './pages/CustomerLedgerPage';

const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.roleType === 'DRIVER') return <Navigate to="/driver" replace />;
  if (user.roleType === 'PARTY') return <Navigate to="/portal" replace />;
  return <Layout>{children}</Layout>;
};

const ProtectedDriverRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <DriverLayout>{children}</DriverLayout>;
};

const ProtectedCustomerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <CustomerLayout>{children}</CustomerLayout>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Web Portal */}
          <Route path="/" element={<ProtectedAdminRoute><Dashboard /></ProtectedAdminRoute>} />
          <Route path="/radar" element={<ProtectedAdminRoute><NearbyRadar /></ProtectedAdminRoute>} />
          <Route path="/vehicles" element={<ProtectedAdminRoute><VehiclesPage /></ProtectedAdminRoute>} />
          <Route path="/drivers" element={<ProtectedAdminRoute><DriversPage /></ProtectedAdminRoute>} />
          <Route path="/parties" element={<ProtectedAdminRoute><PartiesPage /></ProtectedAdminRoute>} />
          <Route path="/shipments" element={<ProtectedAdminRoute><ShipmentsPage /></ProtectedAdminRoute>} />
          <Route path="/trips" element={<ProtectedAdminRoute><TripsPage /></ProtectedAdminRoute>} />
          <Route path="/compliance" element={<ProtectedAdminRoute><CompliancePage /></ProtectedAdminRoute>} />
          <Route path="/invoices" element={<ProtectedAdminRoute><InvoicesPage /></ProtectedAdminRoute>} />
          <Route path="/payments" element={<ProtectedAdminRoute><PaymentsPage /></ProtectedAdminRoute>} />
          <Route path="/reports" element={<ProtectedAdminRoute><ReportsPage /></ProtectedAdminRoute>} />
          <Route path="/audit-logs" element={<ProtectedAdminRoute><AuditLogsPage /></ProtectedAdminRoute>} />

          {/* Driver Mobile Console */}
          <Route path="/driver" element={<ProtectedDriverRoute><DriverDutyPage /></ProtectedDriverRoute>} />
          <Route path="/driver/trips" element={<ProtectedDriverRoute><DriverTripsPage /></ProtectedDriverRoute>} />
          <Route path="/driver/expenses" element={<ProtectedDriverRoute><DriverExpensesPage /></ProtectedDriverRoute>} />
          <Route path="/driver/pod" element={<ProtectedDriverRoute><DriverPodPage /></ProtectedDriverRoute>} />
          <Route path="/driver/profile" element={<ProtectedDriverRoute><DriverProfilePage /></ProtectedDriverRoute>} />

          {/* Customer / Consignor Portal */}
          <Route path="/portal" element={<ProtectedCustomerRoute><CustomerDashboardPage /></ProtectedCustomerRoute>} />
          <Route path="/portal/book" element={<ProtectedCustomerRoute><CustomerBookingPage /></ProtectedCustomerRoute>} />
          <Route path="/portal/invoices" element={<ProtectedCustomerRoute><CustomerInvoicesPage /></ProtectedCustomerRoute>} />
          <Route path="/portal/ledger" element={<ProtectedCustomerRoute><CustomerLedgerPage /></ProtectedCustomerRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
