import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, ExternalLink, FilePlus2, FolderPlus, LayoutDashboard, LogOut } from 'lucide-react';
import { clearAdminSession, getStoredAdmin } from '../utils/api';

export default function AdminNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = getStoredAdmin();

  const handleLogout = () => {
    clearAdminSession();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Insert Project', path: '/admin/projects/new', icon: FolderPlus },
    { label: 'Insert Blog', path: '/admin/blogs/new', icon: FilePlus2 },
  ];

  return (
    <div className="bg-[#07111f] text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent text-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-accent">
              Quora Builders Admin
            </p>
            <p className="text-xs text-gray-300">
              {admin?.name ? `Signed in as ${admin.name} (${admin.email})` : 'Content Management Portal'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                  active
                    ? 'bg-accent text-primary'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <Link
            to="/projects"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-gray-300 hover:text-accent bg-white/5"
          >
            <span>View Projects</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/blog"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-gray-300 hover:text-accent bg-white/5"
          >
            <span>View Blog</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
