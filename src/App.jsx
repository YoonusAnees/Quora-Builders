import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { trackPageView } from './utils/analytics';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import WillemLoader from './components/WillemLoader';
import ConstructionPageTransition from './components/ConstructionPageTransition';
import RouteErrorBoundary from './components/RouteErrorBoundary';

import Home from './pages/Home';
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const KandyLocalSEO = lazy(() => import('./pages/KandyLocalSEO'));
const LocationDetail = lazy(() => import('./pages/LocationDetail'));
const CostGuide = lazy(() => import('./pages/CostGuide'));
const GuideDetail = lazy(() => import('./pages/GuideDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminRegister = lazy(() => import('./pages/admin/AdminRegister'));
const AdminResetPassword = lazy(() => import('./pages/admin/AdminResetPassword'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProjectCreate = lazy(() => import('./pages/admin/AdminProjectCreate'));
const AdminBlogCreate = lazy(() => import('./pages/admin/AdminBlogCreate'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const LegalNotice = lazy(() => import('./pages/LegalNotice'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PublicRoutes() {
  const location = useLocation();

  return (
    <RouteErrorBoundary key={location.pathname}>
      <Suspense fallback={<div className="min-h-screen bg-neutral-950" />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:serviceSlug" element={<ServiceDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectSlug" element={<ProjectDetail />} />
          <Route path="/house-construction-kandy" element={<KandyLocalSEO />} />
          <Route path="/locations/:locationSlug" element={<LocationDetail />} />
          <Route path="/house-construction-cost-kandy" element={<CostGuide />} />
          <Route path="/costs" element={<CostGuide />} />
          <Route path="/guides/:guideSlug" element={<GuideDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:blogSlug" element={<BlogDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<LegalNotice />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

function AdminRoutes() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#07111f] font-sans text-neutral-dark antialiased">
      <RouteErrorBoundary key={location.pathname}>
        <Suspense fallback={<div className="min-h-screen bg-[#07111f]" />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/register" element={<AdminRegister />} />
            <Route path="/admin/reset-password" element={<AdminResetPassword />} />
            <Route path="/admin/forgot-password" element={<AdminResetPassword />} />
            <Route path="/admin/projects/new" element={<AdminProjectCreate />} />
            <Route path="/admin/blogs/new" element={<AdminBlogCreate />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="*" element={<AdminLogin />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  useEffect(() => {
    if (!isAdminRoute) {
      trackPageView(location.pathname);
    }
  }, [location.pathname, isAdminRoute]);

  if (isAdminRoute) {
    return <AdminRoutes />;
  }

  return (
    <>
      <ConstructionPageTransition />
      <WillemLoader>
        <div className="flex flex-col min-h-screen bg-neutral-light font-sans text-neutral-dark antialiased">
          <Navbar />
          <main className="grow">
            <PublicRoutes />
          </main>
          <Footer />
        </div>
      </WillemLoader>
    </>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppShell />
    </Router>
  );
}

export default App;
