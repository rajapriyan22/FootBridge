import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { useAuth } from './context/AuthContext';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ImpactPage } from './pages/public/ImpactPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Dashboard Layout & Views
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { ProviderOverview } from './pages/dashboard/provider/ProviderOverview';
import { CreateDonationView } from './pages/dashboard/provider/CreateDonationView';
import { ProviderDonationsView } from './pages/dashboard/provider/ProviderDonationsView';
import { ProviderHandoverView } from './pages/dashboard/provider/ProviderHandoverView';

import { NgoOverview } from './pages/dashboard/ngo/NgoOverview';
import { BrowseDonationsView } from './pages/dashboard/ngo/BrowseDonationsView';
import { NgoClaimsView } from './pages/dashboard/ngo/NgoClaimsView';
import { NgoCollectorsView } from './pages/dashboard/ngo/NgoCollectorsView';
import { NgoVerificationView } from './pages/dashboard/ngo/NgoVerificationView';

import { CollectorOverview } from './pages/dashboard/collector/CollectorOverview';
import { CollectorTasksView } from './pages/dashboard/collector/CollectorTasksView';

import { AdminOverview } from './pages/dashboard/admin/AdminOverview';
import { AdminNgoReviewView } from './pages/dashboard/admin/AdminNgoReviewView';
import { AdminCollectorReviewView } from './pages/dashboard/admin/AdminCollectorReviewView';
import { AdminUsersView } from './pages/dashboard/admin/AdminUsersView';
import { AdminAuditLogsView } from './pages/dashboard/admin/AdminAuditLogsView';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-slate-500">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Role-based Dashboard Home Redirect
const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ROLE_ADMIN') return <Navigate to="/dashboard/admin" replace />;
  if (user.role === 'ROLE_PROVIDER') return <Navigate to="/dashboard/provider" replace />;
  if (user.role === 'ROLE_NGO') return <Navigate to="/dashboard/ngo" replace />;
  if (user.role === 'ROLE_COLLECTOR') return <Navigate to="/dashboard/collector" replace />;
  return <Navigate to="/" replace />;
};

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Routes>
        {/* Public Website Routes (Wrapped with Navbar & Footer) */}
        <Route
          path="/*"
          element={
            <>
              <Navbar />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/impact" element={<ImpactPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Routes>
              </div>
              <Footer />
            </>
          }
        />

        {/* Protected Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardRedirect />} />

          {/* Provider Routes */}
          <Route path="provider" element={<ProviderOverview />} />
          <Route path="provider/create" element={<CreateDonationView />} />
          <Route path="provider/donations" element={<ProviderDonationsView />} />
          <Route path="provider/handover" element={<ProviderHandoverView />} />

          {/* NGO Routes */}
          <Route path="ngo" element={<NgoOverview />} />
          <Route path="ngo/browse" element={<BrowseDonationsView />} />
          <Route path="ngo/claims" element={<NgoClaimsView />} />
          <Route path="ngo/collectors" element={<NgoCollectorsView />} />
          <Route path="ngo/verification" element={<NgoVerificationView />} />

          {/* Collector Routes */}
          <Route path="collector" element={<CollectorOverview />} />
          <Route path="collector/tasks" element={<CollectorTasksView />} />

          {/* Admin Routes */}
          <Route path="admin" element={<AdminOverview />} />
          <Route path="admin/ngos" element={<AdminNgoReviewView />} />
          <Route path="admin/collectors" element={<AdminCollectorReviewView />} />
          <Route path="admin/users" element={<AdminUsersView />} />
          <Route path="admin/audit-logs" element={<AdminAuditLogsView />} />
        </Route>
      </Routes>
    </div>
  );
}
