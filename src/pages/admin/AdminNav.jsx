import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FilePlus2,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import {
  apiRequest,
  clearAdminSession,
  getAdminToken,
  getStoredAdmin,
  setAdminSession,
} from '../../utils/api';
import logo from '../../assets/Logo.webp';

export default function AdminNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(() => getStoredAdmin());
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const mobileDrawerOpen = openMenuPath === location.pathname;

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return undefined;
    let active = true;
    apiRequest('/api/auth/me')
      .then((data) => {
        if (active && data?.admin) {
          setAdmin(data.admin);
          setAdminSession(token, data.admin);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (/authentication|expired|rejected|pending|no longer exists/i.test(err.message || '')) {
          clearAdminSession();
          navigate('/admin/login', { replace: true });
        }
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const openMobileDrawer = () => setOpenMenuPath(location.pathname);
  const closeMobileDrawer = () => setOpenMenuPath(null);

  const handleLogout = () => {
    clearAdminSession();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Insert Project', path: '/admin/projects/new', icon: FolderPlus },
    { label: 'Insert Blog', path: '/admin/blogs/new', icon: FilePlus2 },
    {
      label: admin?.role === 'super_admin' ? 'Team & Approvals' : 'Account & Password',
      path: '/admin/users',
      icon: Users,
    },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#07111f] text-white">
      <div className="space-y-6 p-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
          <Link
            to="/admin/dashboard"
            onClick={isMobile ? closeMobileDrawer : undefined}
            className="flex items-center gap-3 min-w-0"
          >
            <img
              src={logo}
              alt="Quora Builders Logo"
              className="h-10 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-widest text-accent truncate">
                Quora Builders
              </p>
              <p className="text-[11px] font-semibold text-gray-300 truncate">
                Admin Portal
              </p>
            </div>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={closeMobileDrawer}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Admin Account Summary */}
        <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent">
              {admin?.role === 'super_admin' ? 'Super Admin' : admin?.role === 'sub_admin' ? 'Sub-Admin' : 'Signed In Admin'}
            </p>
          </div>
          <p className="text-xs font-bold text-white truncate mt-0.5">
            {admin?.name || 'Administrator'}
          </p>
          {admin?.email && (
            <p className="text-[11px] text-gray-400 truncate">{admin.email}</p>
          )}
        </div>

        {/* Main Navigation */}
        <nav aria-label="Admin navigation" className="space-y-1.5">
          <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2">
            Manage Content
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.path ||
              (item.path === '/admin/dashboard' && location.pathname === '/admin');

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={isMobile ? closeMobileDrawer : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? 'bg-accent text-primary shadow-md'
                    : 'text-gray-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick Live Website Links */}
        <div className="space-y-1.5 pt-2 border-t border-white/10">
          <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2">
            Public Website
          </p>
          <Link
            to="/projects"
            target="_blank"
            rel="noopener noreferrer"
            onClick={isMobile ? closeMobileDrawer : undefined}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-accent hover:bg-white/5 transition-colors"
          >
            <span>View Projects</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </Link>

          <Link
            to="/blog"
            target="_blank"
            rel="noopener noreferrer"
            onClick={isMobile ? closeMobileDrawer : undefined}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-accent hover:bg-white/5 transition-colors"
          >
            <span>View Blog</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>
      </div>

      {/* Bottom Sign Out */}
      <div className="p-5 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 border-r border-white/10 shadow-2xl">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#07111f] text-white border-b border-white/10 shadow-md">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <img
              src={logo}
              alt="Quora Builders Logo"
              className="h-9 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-accent truncate">
                Quora Builders Admin
              </p>
              <p className="text-[11px] text-gray-300 truncate max-w-[200px] sm:max-w-xs">
                {admin?.name ? `${admin.name}` : 'Management Portal'}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={openMobileDrawer}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10 text-xs font-bold cursor-pointer shrink-0"
            aria-label="Open admin sidebar"
            aria-expanded={mobileDrawerOpen}
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Out Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={closeMobileDrawer}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-white/10 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
