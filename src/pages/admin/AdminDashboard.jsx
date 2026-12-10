import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  FolderPlus,
  Hammer,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import SEO from '../../components/SEO';
import AdminNav from './AdminNav';
import { GUIDES, PROJECTS } from '../../config/company';
import {
  apiRequest,
  fetchBlogsFromApi,
  fetchProjectsFromApi,
  getAdminToken,
} from '../../utils/api';
import { getOptimizedImageUrl } from '../../utils/cloudinary';

const DEFAULT_BLOG_IMG =
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=600';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [remoteProjects, setRemoteProjects] = useState([]);
  const [remoteBlogs, setRemoteBlogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [projectsData, blogsData] = await Promise.all([
        fetchProjectsFromApi(),
        fetchBlogsFromApi(),
      ]);
      setRemoteProjects(projectsData);
      setRemoteBlogs(blogsData);
    } catch (err) {
      setError(err.message || 'Unable to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login', { replace: true });
      return undefined;
    }

    let active = true;
    Promise.all([fetchProjectsFromApi(), fetchBlogsFromApi()])
      .then(([projectsData, blogsData]) => {
        if (!active) return;
        setRemoteProjects(projectsData);
        setRemoteBlogs(blogsData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  // Combine database + built-in portfolio projects (DB overrides matching slug)
  const allProjects = useMemo(() => {
    const map = new Map();
    remoteProjects.forEach((p) => {
      if (p?.slug) {
        map.set(p.slug, {
          ...p,
          status: p.status === 'Ongoing' ? 'Ongoing' : 'Completed',
          isDatabase: true,
        });
      }
    });
    PROJECTS.forEach((p) => {
      if (!map.has(p.slug)) {
        map.set(p.slug, {
          ...p,
          status: p.status === 'Ongoing' ? 'Ongoing' : 'Completed',
          isDatabase: false,
        });
      }
    });
    return Array.from(map.values());
  }, [remoteProjects]);

  const allBlogs = useMemo(() => {
    const map = new Map();
    remoteBlogs.forEach((b) => {
      if (b?.slug) {
        map.set(b.slug, {
          ...b,
          coverImage: b.coverImage || DEFAULT_BLOG_IMG,
          isDatabase: true,
        });
      }
    });
    GUIDES.forEach((g) => {
      if (!map.has(g.slug)) {
        map.set(g.slug, {
          ...g,
          category: 'Built-in Guide',
          coverImage: DEFAULT_BLOG_IMG,
          isDatabase: false,
        });
      }
    });
    return Array.from(map.values());
  }, [remoteBlogs]);

  const stats = useMemo(() => {
    const ongoingCount = allProjects.filter((p) => p.status === 'Ongoing').length;
    const completedCount = allProjects.filter((p) => p.status !== 'Ongoing').length;
    return {
      totalProjects: allProjects.length,
      dbProjects: remoteProjects.length,
      ongoingCount,
      completedCount,
      totalBlogs: allBlogs.length,
      dbBlogs: remoteBlogs.length,
    };
  }, [allProjects, allBlogs, remoteProjects.length, remoteBlogs.length]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((proj) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Ongoing' && proj.status === 'Ongoing') ||
        (statusFilter === 'Finished' && proj.status !== 'Ongoing');
      const matchesSearch =
        !q ||
        proj.title?.toLowerCase().includes(q) ||
        proj.location?.toLowerCase().includes(q) ||
        proj.category?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [allProjects, statusFilter, searchQuery]);

  const handleToggleProjectStatus = async (proj) => {
    if (!proj._id) return;
    const nextStatus = proj.status === 'Ongoing' ? 'Completed' : 'Ongoing';
    setBusyId(proj._id);
    setError('');
    try {
      await apiRequest(`/api/projects/${proj._id}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setRemoteProjects((prev) =>
        prev.map((item) => (item._id === proj._id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(err.message || 'Failed to update project status.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteProject = async (id) => {
    if (!id || !window.confirm('Delete this project from MongoDB?')) return;
    setBusyId(id);
    setError('');
    try {
      await apiRequest(`/api/projects/${id}`, { method: 'DELETE' });
      setRemoteProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!id || !window.confirm('Delete this blog article from MongoDB?')) return;
    setBusyId(id);
    setError('');
    try {
      await apiRequest(`/api/blogs/${id}`, { method: 'DELETE' });
      setRemoteBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete blog article.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light lg:pl-64">
      <SEO
        title="Admin Dashboard | Quora Builders"
        description="Private project and blog overview dashboard."
        noIndex={true}
      />

      <AdminNav />

      <section className="py-6 sm:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Header & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-neutral-muted mt-1">
                Monitor total, ongoing, and finished projects alongside published blogs and guides.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={loadAll}
                disabled={loading}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white hover:border-primary text-primary text-xs font-bold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <Link
                to="/admin/projects/new"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-light text-white text-xs font-bold shadow"
              >
                <FolderPlus className="w-4 h-4 text-accent shrink-0" />
                <span>Insert Project</span>
              </Link>
              <Link
                to="/admin/blogs/new"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-primary text-xs font-black shadow"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" />
                <span>Insert Blog</span>
              </Link>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* KPI Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-muted">
                  Total Projects
                </span>
                <div className="p-1.5 sm:p-2 rounded-lg bg-primary/5 text-primary shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-primary">{stats.totalProjects}</div>
              <p className="text-[11px] text-neutral-muted font-medium">
                {stats.dbProjects} Database • {stats.totalProjects - stats.dbProjects} Built-in
              </p>
            </div>

            <div className="bg-white border border-amber-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-700">
                  Ongoing Projects
                </span>
                <div className="p-1.5 sm:p-2 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                  <Hammer className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-600">{stats.ongoingCount}</div>
              <p className="text-[11px] text-neutral-muted font-medium">
                Active construction sites
              </p>
            </div>

            <div className="bg-white border border-emerald-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Finished Projects
                </span>
                <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600">{stats.completedCount}</div>
              <p className="text-[11px] text-neutral-muted font-medium">
                Completed & handed over
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-muted">
                  Total Blogs
                </span>
                <div className="p-1.5 sm:p-2 rounded-lg bg-accent/15 text-primary shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-primary">{stats.totalBlogs}</div>
              <p className="text-[11px] text-neutral-muted font-medium">
                {stats.dbBlogs} Database • {stats.totalBlogs - stats.dbBlogs} Built-in Guides
              </p>
            </div>
          </div>

          {/* All Projects Overview */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-primary">
                  All Projects ({filteredProjects.length})
                </h2>
                <p className="text-xs text-neutral-muted">
                  Toggle Ongoing / Finished status or manage database projects.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
                <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-neutral-light p-1 rounded-lg border border-gray-200">
                  {['All', 'Ongoing', 'Finished'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${statusFilter === tab
                          ? 'bg-primary text-accent shadow-sm'
                          : 'text-neutral-muted hover:text-primary'
                        }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-60">
                  <Search className="w-3.5 h-3.5 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title or location..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-gray-200 bg-neutral-light focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {filteredProjects.map((proj) => {
                const isOngoing = proj.status === 'Ongoing';
                const isBusy = busyId === proj._id;

                return (
                  <div
                    key={proj.slug}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-neutral-light/60 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <img
                        src={getOptimizedImageUrl(proj.image, 200)}
                        alt={proj.title}
                        className="w-16 h-12 rounded-lg object-cover shrink-0 bg-gray-100 border border-gray-200"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <Link
                            to={`/projects/${proj.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-sm text-primary hover:text-accent line-clamp-2 sm:truncate"
                          >
                            {proj.title}
                          </Link>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${isOngoing
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              }`}
                          >
                            {isOngoing ? (
                              <Clock className="w-2.5 h-2.5" />
                            ) : (
                              <CheckCircle2 className="w-2.5 h-2.5" />
                            )}
                            <span>{isOngoing ? 'Ongoing' : 'Finished'}</span>
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-neutral-muted shrink-0">
                            {proj.isDatabase ? 'Database' : 'Built-in'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-muted truncate">
                          {proj.location} • {proj.category} {proj.area ? `• ${proj.area}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t border-gray-100 sm:border-t-0">
                      {proj.isDatabase && proj._id && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleProjectStatus(proj)}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-accent text-xs font-bold text-primary cursor-pointer disabled:opacity-50"
                        >
                          {isOngoing ? 'Mark Finished' : 'Mark Ongoing'}
                        </button>
                      )}

                      <Link
                        to={`/projects/${proj.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-neutral-muted hover:text-primary hover:bg-gray-100"
                        title="View live project"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      {proj.isDatabase && proj._id && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteProject(proj._id)}
                          className="p-2 rounded-lg text-neutral-muted hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                          title="Delete project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredProjects.length === 0 && (
                <div className="p-8 text-center text-sm text-neutral-muted">
                  No projects match the current filter.
                </div>
              )}
            </div>
          </div>

          {/* All Blogs & Guides Overview */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-primary">
                  All Blogs & Articles ({allBlogs.length})
                </h2>
                <p className="text-xs text-neutral-muted">
                  Published MongoDB blog articles and built-in construction guides.
                </p>
              </div>
              <Link
                to="/admin/blogs/new"
                className="text-xs font-bold text-primary hover:text-accent underline self-start sm:self-auto"
              >
                + New Article
              </Link>
            </div>

            <div className="divide-y divide-gray-100">
              {allBlogs.map((post) => (
                <div
                  key={post.slug}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-neutral-light/60 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <img
                      src={getOptimizedImageUrl(post.coverImage, 200)}
                      alt={post.title}
                      className="w-16 h-12 rounded-lg object-cover shrink-0 bg-gray-100 border border-gray-200"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <Link
                          to={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-sm text-primary hover:text-accent line-clamp-2 sm:truncate"
                        >
                          {post.title}
                        </Link>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-neutral-muted shrink-0">
                          {post.isDatabase ? 'Database' : 'Built-in'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-muted truncate">
                        {post.category} • {post.date} • {post.author}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t border-gray-100 sm:border-t-0">
                    <Link
                      to={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg text-neutral-muted hover:text-primary hover:bg-gray-100"
                      title="View live article"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    {post.isDatabase && post._id && (
                      <button
                        type="button"
                        disabled={busyId === post._id}
                        onClick={() => handleDeleteBlog(post._id)}
                        className="p-2 rounded-lg text-neutral-muted hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                        title="Delete blog article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
