import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import SEO from '../components/SEO';
import { apiRequest, getAdminToken, setAdminSession } from '../utils/api';

export default function AdminRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    registrationKey: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (getAdminToken()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        token: null,
        body: {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          registrationKey: formData.registrationKey || undefined,
        },
      });
      setAdminSession(data.token, data.admin);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Admin Register | Quora Builders"
        description="Private administrator registration for Quora Builders."
        noIndex={true}
      />

      <section className="min-h-screen bg-[#07111f] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-primary text-white p-6 sm:p-8 border-b border-primary-light">
            <div className="inline-flex items-center gap-2 text-accent text-xs font-black uppercase tracking-widest mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Setup</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Create Admin Account</h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-1">
              Register an administrator to publish projects and blog articles.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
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
              <label htmlFor="reg-name" className="block text-xs font-extrabold uppercase text-primary mb-1 tracking-wider">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Eng. Name"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-extrabold uppercase text-primary mb-1 tracking-wider">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@quorabuilders.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-extrabold uppercase text-primary mb-1 tracking-wider">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-pass"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 chars"
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-extrabold uppercase text-primary mb-1 tracking-wider">
                  Confirm *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                  />
                </div>
              </div>
            </div>



            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover text-primary font-black py-3.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Creating Account...' : 'Register Admin Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-center text-xs text-neutral-muted pt-1">
              Already registered?{' '}
              <Link to="/admin/login" className="font-bold text-primary hover:text-accent underline">
                Sign in here
              </Link>
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
