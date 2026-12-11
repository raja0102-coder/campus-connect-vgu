import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastContainer } from './components/common/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { DeliverPackagePage } from './pages/DeliverPackagePage';
import { DeliveryHistoryPage } from './pages/DeliveryHistoryPage';
import { DeliveryTrackingPage } from './pages/DeliveryTrackingPage';
import { DigitalResourcesPage } from './pages/DigitalResourcesPage';
import { EarningsDashboardPage } from './pages/EarningsDashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MyListingsPage } from './pages/MyListingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PartnerDashboardPage } from './pages/PartnerDashboardPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ProductInquiriesPage } from './pages/ProductInquiriesPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { UploadResourcePage } from './pages/UploadResourcePage';

function RouterShell({ children }) {
  const isStaticServer =
    typeof window !== 'undefined' &&
    (window.location.pathname.endsWith('.html') ||
      window.location.pathname.startsWith('/dist') ||
      window.location.port === '5500' ||
      window.location.protocol === 'file:');

  if (isStaticServer) {
    return <HashRouter>{children}</HashRouter>;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const basename = rawBase === './' ? '/' : rawBase;
  return <BrowserRouter basename={basename}>{children}</BrowserRouter>;
}

export function App() {
  return (
    <ErrorBoundary>
      <RouterShell>
        <ToastProvider>
          <AuthProvider>
            <NotificationProvider>
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Authenticated (profile & settings accessible even while pending verification) */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute requireVerified={false}>
                    <StudentProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute requireVerified={false}>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Verified Campus Member Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/marketplace"
                element={
                  <ProtectedRoute>
                    <MarketplacePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/marketplace/new"
                element={
                  <ProtectedRoute>
                    <CreateListingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/marketplace/:id"
                element={
                  <ProtectedRoute>
                    <ProductDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/marketplace/:id/edit"
                element={
                  <ProtectedRoute>
                    <CreateListingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-listings"
                element={
                  <ProtectedRoute>
                    <MyListingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inquiries"
                element={
                  <ProtectedRoute>
                    <ProductInquiriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resources"
                element={
                  <ProtectedRoute>
                    <DigitalResourcesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resources/upload"
                element={
                  <ProtectedRoute>
                    <UploadResourcePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delivery/request"
                element={
                  <ProtectedRoute>
                    <DeliverPackagePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delivery/tracking"
                element={
                  <ProtectedRoute>
                    <DeliveryTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delivery/tracking/:id"
                element={
                  <ProtectedRoute>
                    <DeliveryTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/partner/dashboard"
                element={
                  <ProtectedRoute>
                    <PartnerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delivery/history"
                element={
                  <ProtectedRoute>
                    <DeliveryHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/partner/earnings"
                element={
                  <ProtectedRoute>
                    <EarningsDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Route */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
      </RouterShell>
    </ErrorBoundary>
  );
}

export default App;
