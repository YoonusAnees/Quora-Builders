import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2 } from 'lucide-react';
import SectionTitle from '../components/SectionTitle';
import ProjectCard from '../components/ProjectCard';
import PageWrapper from '../components/PageWrapper';
import SEO from '../components/SEO';
import { PROJECTS } from '../config/company';
import { fetchProjectsFromApi } from '../utils/api';

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [remoteProjects, setRemoteProjects] = useState([]);

  useEffect(() => {
    let active = true;
    fetchProjectsFromApi().then((items) => {
      if (active && items.length > 0) {
        setRemoteProjects(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const allProjects = useMemo(() => {
    const map = new Map();
    remoteProjects.forEach((p) => {
      if (p?.slug) map.set(p.slug, p);
    });
    PROJECTS.forEach((p) => {
      if (!map.has(p.slug)) map.set(p.slug, p);
    });
    return Array.from(map.values());
  }, [remoteProjects]);

  const categories = useMemo(() => {
    const unique = new Set(allProjects.map((p) => p.category || 'Residential'));
    return ['All', ...Array.from(unique)];
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    return allProjects.filter((p) => {
      const matchesCat = activeFilter === 'All' || p.category === activeFilter;
      const isOngoing = String(p.status || '').toLowerCase() === 'ongoing';
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Ongoing' && isOngoing) ||
        (statusFilter === 'Finished' && !isOngoing);
      return matchesCat && matchesStatus;
    });
  }, [allProjects, activeFilter, statusFilter]);

  return (
    <PageWrapper>
      <SEO
        title="Completed Projects Portfolio | Building Construction Kandy"
        description="Browse Quora Builders' portfolio of completed residential buildings, luxury villas, and hillside builds across Kandy, Peradeniya, Katugastota, and Kundasale."
        canonical="/projects"
      />

      {/* Sub-Hero Header */}
      <section className="relative bg-primary text-white py-20 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none select-none"
             style={{ backgroundImage: `url('https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200')` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-transparent" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center md:text-left space-y-4">
          <div className="flex justify-center md:justify-start items-center space-x-2">
            <span className="w-8 h-1 bg-accent rounded" />
            <span className="text-accent uppercase tracking-widest text-xs font-bold">Kandy Showcase</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
            Completed <span className="text-accent">Projects</span>
          </h1>
          <p className="text-gray-300 max-w-2xl text-sm md:text-base leading-relaxed font-medium">
            Explore our portfolio of luxury hillside villas, contemporary family residences, and custom home builds engineered across Kandy.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            subtitle="ARCHITECTURAL PORTFOLIO"
            title="Real Completed Residences in Kandy"
          />

          {/* Filter Navigation Tabs */}
          <div className="flex flex-col items-center gap-4 mb-12">
            <div className="flex flex-wrap justify-center items-center gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveFilter(category)}
                  className={`px-6 py-2.5 rounded-sm font-bold tracking-wider text-xs uppercase transition-all duration-300 cursor-pointer ${
                    activeFilter === category
                      ? 'bg-accent text-primary shadow-md'
                      : 'bg-neutral-light border border-gray-200 text-neutral-muted hover:border-accent hover:text-primary'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Project Status Filter Chips: All / Finished / Ongoing */}
            <div className="flex flex-wrap justify-center items-center gap-2">
              {['All', 'Finished', 'Ongoing'].map((statusTab) => (
                <button
                  key={statusTab}
                  type="button"
                  onClick={() => setStatusFilter(statusTab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    statusFilter === statusTab
                      ? statusTab === 'Ongoing'
                        ? 'bg-amber-400 text-[#07111f] border-amber-400 shadow-sm'
                        : statusTab === 'Finished'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-white text-neutral-muted border-gray-200 hover:border-primary/40 hover:text-primary'
                  }`}
                >
                  {statusTab === 'All' ? 'All Statuses' : statusTab}
                </button>
              ))}
            </div>
          </div>

          {/* Project Gallery Grid / Empty State */}
          {filteredProjects.length === 0 ? (
            <div className="max-w-lg mx-auto text-center bg-neutral-light border border-gray-200 rounded-2xl p-10 space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Building2 className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-extrabold text-primary">
                {statusFilter === 'Ongoing'
                  ? 'No Ongoing Projects Available'
                  : statusFilter === 'Finished'
                    ? 'No Finished Projects Available'
                    : 'No Projects Available'}
              </h3>
              <p className="text-sm text-neutral-muted">
                There are currently no projects matching this filter. Check back soon or view all projects.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All');
                  setStatusFilter('All');
                }}
                className="inline-flex items-center justify-center bg-primary hover:bg-primary-light text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <motion.div 
              layout 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => {
                  const galleryItems = [
                    ...(Array.isArray(project.gallery) ? project.gallery : []),
                    ...(Array.isArray(project.images) ? project.images : []),
                    ...(Array.isArray(project.videos) ? project.videos : []),
                  ];
                  const hasVideo = galleryItems.some(
                    (item) =>
                      item?.type === 'video' ||
                      (typeof item === 'string' && /\.(mp4|webm|mov)|youtube|youtu\.be|vimeo/i.test(item))
                  ) || (Array.isArray(project.videos) && project.videos.length > 0);

                  return (
                    <ProjectCard
                      key={project.slug}
                      image={project.image}
                      title={project.title}
                      location={project.location}
                      category={project.category}
                      description={project.description}
                      slug={project.slug}
                      status={project.status || 'Completed'}
                      mediaCount={galleryItems.length || 1}
                      hasVideo={hasVideo}
                    />
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </PageWrapper>
  );
}
