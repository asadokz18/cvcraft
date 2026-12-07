import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { AdminRoute, GuestOnlyRoute, ProtectedRoute, ScrollToTop } from './components/common/RouteGuards';
import { PageLoader } from './components/common/Feedback';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

const Home = lazy(() => import('./pages/Home'));
const Categories = lazy(() => import('./pages/Categories'));
const Templates = lazy(() => import('./pages/Templates'));
const ImportCV = lazy(() => import('./pages/ImportCV'));
const Builder = lazy(() => import('./pages/Builder'));
const Preview = lazy(() => import('./pages/Preview'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const AdminLogin = lazy(() => import('./pages/auth/AdminLogin'));
const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'));
const Overview = lazy(() => import('./pages/dashboard/Overview'));
const MyCVs = lazy(() => import('./pages/dashboard/MyCVs'));
const SavedTemplates = lazy(() => import('./pages/dashboard/SavedTemplates'));
const AccountSettings = lazy(() => import('./pages/dashboard/AccountSettings'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminCVs = lazy(() => import('./pages/admin/AdminCVs'));
const AdminTemplates = lazy(() => import('./pages/admin/AdminTemplates'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CatalogProvider>
          <ConfirmProvider>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route index element={<Home />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="templates" element={<Templates />} />
                  <Route path="import" element={<ImportCV />} />
                  <Route path="privacy" element={<Legal kind="privacy" />} />
                  <Route path="terms" element={<Legal kind="terms" />} />
                  <Route path="*" element={<NotFound />} />
                </Route>

                <Route element={<AuthLayout />}>
                  <Route path="login" element={<GuestOnlyRoute><Login /></GuestOnlyRoute>} />
                  <Route path="register" element={<GuestOnlyRoute><Register /></GuestOnlyRoute>} />
                  <Route path="forgot-password" element={<GuestOnlyRoute><ForgotPassword /></GuestOnlyRoute>} />
                  <Route path="reset-password/:token" element={<ResetPassword />} />
                  <Route path="verify-email/:token" element={<VerifyEmail />} />
                  <Route path="admin/login" element={<AdminLogin />} />
                </Route>

                <Route path="builder/:id?" element={<Builder />} />
                <Route path="preview/:id?" element={<Preview />} />

                <Route path="dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                  <Route index element={<Overview />} />
                  <Route path="cvs" element={<MyCVs />} />
                  <Route path="templates" element={<SavedTemplates />} />
                  <Route path="settings" element={<AccountSettings />} />
                </Route>

                <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="cvs" element={<AdminCVs />} />
                  <Route path="templates" element={<AdminTemplates />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Routes>
            </Suspense>
            <Toaster position="top-center" toastOptions={{ className: '!rounded-xl !text-sm !font-semibold dark:!bg-ink-800 dark:!text-white', duration: 3500 }} />
          </ConfirmProvider>
        </CatalogProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
