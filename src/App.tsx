import {Toaster} from 'react-hot-toast';
import {BrowserRouter, Navigate, Outlet, Route, Routes, useLocation} from 'react-router-dom';
import {Footer} from './components/Footer.tsx';
import {Navbar} from './components/Navbar.tsx';
import {AppProvider, useApp} from './context/AppContext.tsx';
import {AboutPage} from './pages/AboutPage.tsx';
import {AdminLoginPage, CustomerLoginPage, CustomerRegisterPage} from './pages/AuthPages.tsx';
import {ContactPage} from './pages/ContactPage.tsx';
import {CustomerDashboardLayout} from './pages/CustomerDashboard.tsx';
import {GalleryPage} from './pages/GalleryPage.tsx';
import {HomePage} from './pages/HomePage.tsx';
import {PackagesPage} from './pages/PackagesPage.tsx';
import {ServiceDetailPage} from './pages/ServiceDetailPage.tsx';
import {ServicesPage} from './pages/ServicesPage.tsx';
import {AdminLayout} from './pages/admin/AdminLayout.tsx';

function PublicShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function RequireCustomer({children}: {children: React.ReactNode}) {
  const {user, authLoading} = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center">
        <div className="text-sm font-medium text-[#800020]">Loading account...</div>
      </div>
    );
  }
  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
}

function RequireAdmin({children}: {children: React.ReactNode}) {
  const {user, authLoading} = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center">
        <div className="text-sm font-medium text-[#800020]">Verifying administrator session...</div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1F2937',
              color: '#FFFFFF',
              fontSize: '13px',
              borderRadius: '10px',
            },
          }}
        />
        <Routes>
          <Route element={<PublicShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<CustomerLoginPage />} />
            <Route path="/register" element={<CustomerRegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Route>

          <Route
            path="/dashboard/*"
            element={
              <RequireCustomer>
                <CustomerDashboardLayout />
              </RequireCustomer>
            }
          />

          <Route
            path="/admin/*"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
