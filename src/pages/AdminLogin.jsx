import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import { apiRequest, getAdminToken, setAdminSession } from '../utils/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (getAdminToken()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        token: null,
        body: { email, password },
      });
      setAdminSession(data.token, data.admin);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Admin Login | Quora Builders"
        description="Private administrator login for Quora Builders."
        noIndex={true}
      />

      <section className="min-h-screen bg-[#07111f] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-primary text-white p-6 sm:p-8 border-b border-primary-light">
            <div className="inline-flex items-center gap-2 text-accent text-xs font-black uppercase tracking-widest mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Admin Sign In</h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-1">
              Sign in to upload projects, gallery videos, and blog articles.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@quorabuilders.com"
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              <ArrowRight className="w-4 h-4 text-accent" />
            </button>

            <p className="text-center text-xs text-neutral-muted pt-1">
              Need an admin account?{' '}
              <Link to="/admin/register" className="font-bold text-primary hover:text-accent underline">
                Register here
              </Link>
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
