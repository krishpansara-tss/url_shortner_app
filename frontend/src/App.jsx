import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/RouteGuard';
import AppLayout from './components/AppLayout';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// User pages
import DashboardPage from './pages/user/DashboardPage';
import UrlsPage from './pages/user/UrlsPage';
import CreateUrlPage from './pages/user/CreateUrlPage';
import UrlDetailPage from './pages/user/UrlDetailPage';
import PaymentsPage from './pages/user/PaymentsPage';
import PaymentDetailPage from './pages/user/PaymentDetailPage';
import ProfilePage from './pages/user/ProfilePage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUrlsPage from './pages/admin/AdminUrlsPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminSystemConfigPage from './pages/admin/AdminSystemConfigPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: '#ffffff',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-border-2)',
              borderRadius: 'var(--radius-lg)',
              fontSize: 'var(--text-14)',
              fontWeight: 500,
              boxShadow: 'var(--shadow-floating)',
              padding: '10px 14px',
            },
            success: {
              iconTheme: { primary: 'var(--color-success-solid)', secondary: '#ffffff' },
            },
            error: {
              iconTheme: { primary: 'var(--color-error-solid)', secondary: '#ffffff' },
            },
          }}
        />
        <Routes>
            {/* Landing */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth routes */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Protected user routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/urls" element={<UrlsPage />} />
                <Route path="/urls/create" element={<CreateUrlPage />} />
                <Route path="/urls/:id" element={<UrlDetailPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/payments/:id" element={<PaymentDetailPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Admin-only routes */}
            <Route element={<ProtectedRoute adminOnly />}>
              <Route element={<AppLayout />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/urls" element={<AdminUrlsPage />} />
                <Route path="/admin/payments" element={<AdminPaymentsPage />} />
                <Route path="/admin/system-config" element={<AdminSystemConfigPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
  );
}
