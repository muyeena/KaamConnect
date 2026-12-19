import React from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ConfigBanner from './components/common/ConfigBanner';
import ToastContainer from './components/common/ToastContainer';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage from './pages/HomePage';
import FindJobsPage from './pages/FindJobsPage';
import FindWorkersPage from './pages/FindWorkersPage';
import JobDetailPage from './pages/JobDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import LoginChoicePage from './pages/LoginChoicePage';
import RegisterChoicePage from './pages/RegisterChoicePage';
import WorkerLoginPage from './pages/WorkerLoginPage';
import WorkerRegisterPage from './pages/WorkerRegisterPage';
import EmployerLoginPage from './pages/EmployerLoginPage';
import EmployerRegisterPage from './pages/EmployerRegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';
import WorkerDashboard from './pages/WorkerDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ConfigBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketplace & Auth Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/jobs" element={<FindJobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="/workers" element={<FindWorkersPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                <Route path="/login" element={<LoginChoicePage />} />
                <Route path="/login/worker" element={<WorkerLoginPage />} />
                <Route path="/login/employer" element={<EmployerLoginPage />} />
                <Route path="/login/admin" element={<AdminLoginPage />} />

                <Route path="/register" element={<RegisterChoicePage />} />
                <Route path="/register/worker" element={<WorkerRegisterPage />} />
                <Route path="/register/employer" element={<EmployerRegisterPage />} />

                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Protected Role-Based Dashboards */}
              <Route
                path="/worker/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['worker']}>
                    <WorkerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
