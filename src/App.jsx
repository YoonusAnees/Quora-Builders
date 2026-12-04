import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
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
const LegalNotice = lazy(() => import('./pages/LegalNotice'));
const NotFound = lazy(() => import('./pages/NotFound'));

function AnimatedRoutes() {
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
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<LegalNotice />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <ConstructionPageTransition />
      <WillemLoader>
        <div className="flex flex-col min-h-screen bg-neutral-light font-sans text-neutral-dark antialiased">
          <Navbar />
          <main className="grow">
            <AnimatedRoutes />
          </main>
          <Footer />
        </div>
      </WillemLoader>
    </Router>
  );
}

export default App;
