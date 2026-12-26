import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MarketingLayout from './components/MarketingLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/marketing/Home';
import About from './pages/marketing/About';
import Templates from './pages/marketing/Templates';
import Pricing from './pages/marketing/Pricing';
import Features from './pages/marketing/Features';
import Contact from './pages/marketing/Contact';
import Faq from './pages/marketing/Faq';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashLayout from './pages/dashboard/DashLayout';
import DashHome from './pages/dashboard/DashHome';
import WeddingEditor from './pages/dashboard/WeddingEditor';
import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import TenantSite from './pages/tenant/TenantSite';
import { isTenantHost } from './lib/tenant';

// One SPA serves all four surfaces; Firebase Hosting targets (main / app /
// admin) all serve this build, and the route decides the surface:
//   /            marketing site        (welcomewedding.in)
//   /app/*       customer dashboard    (app.welcomewedding.in)
//   /admin/*     admin dashboard       (admin.welcomewedding.in)
//   /w/:slug     tenant invitation     (or {slug}.welcomewedding.in root)
export default function App() {
  if (isTenantHost()) {
    return (
      <AuthProvider>
        <BrowserRouter>
          <TenantSite />
        </BrowserRouter>
      </AuthProvider>
    );
  }
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MarketingLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="templates" element={<Templates />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="features" element={<Features />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faq" element={<Faq />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>

          <Route path="w/:slug" element={<TenantSite />} />

          <Route path="app" element={<DashLayout />}>
            <Route
              index
              element={
                <ProtectedRoute loginPath="/login">
                  <DashHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="weddings/:id"
              element={
                <ProtectedRoute loginPath="/login">
                  <WeddingEditor />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="admin" element={<AdminLayout />}>
            <Route
              index
              element={
                <ProtectedRoute adminOnly loginPath="/login">
                  <AdminHome />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
