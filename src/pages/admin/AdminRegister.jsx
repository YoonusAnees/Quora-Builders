import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import SEO from '../../components/SEO';
import { apiRequest, getAdminToken, setAdminSession } from '../../utils/api';

export default function AdminRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('details'); // 'details' | 'otp' | 'pending'
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (getAdminToken()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const requestRegistrationOtp = async () => {
    const data = await apiRequest('/api/auth/register/send-otp', {
      method: 'POST',
      token: null,
      body: {
        name: formData.name,
        email: formData.email,
      },
    });
    setInfo(
      data?.message ||
        `A 6-digit verification code was sent to ${formData.email}. Please check your inbox.`
    );
    setResendCooldown(60);
    setStep('otp');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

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
      await requestRegistrationOtp();
    } catch (err) {
      setError(err.message || 'Unable to send verification OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await requestRegistrationOtp();
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError('Please enter the 6-digit OTP sent to your email.');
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
          otp: cleanOtp,
        },
      });

      if (data?.token) {
        setAdminSession(data.token, data.admin);
        navigate('/admin/dashboard', { replace: true });
        return;
      }

      setStep('pending');
    } catch (err) {
      setError(err.message || 'Verification failed. Please check the OTP and try again.');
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

      <section className="min-h-screen bg-[#07111f] py-8 px-4 sm:py-12 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-primary text-white p-5 sm:p-8 border-b border-primary-light">
            <div className="inline-flex items-center gap-2 text-accent text-xs font-black uppercase tracking-widest mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Setup</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {step === 'otp'
                ? 'Verify Your Email'
                : step === 'pending'
                  ? 'Approval Pending'
                  : 'Create Admin Account'}
            </h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-1">
              {step === 'otp'
                ? `Enter the 6-digit OTP sent to ${formData.email}.`
                : step === 'pending'
                  ? 'Your email has been verified. Awaiting Super Admin confirmation.'
                  : 'Register with a valid email address. New Sub-Admins require Super Admin approval.'}
            </p>
          </div>

          <div className="p-5 sm:p-8 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {info && step !== 'pending' && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{info}</span>
              </div>
            )}

            {step === 'details' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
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
                  <span>{loading ? 'Sending Verification OTP...' : 'Send Email Verification OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyAndRegister} className="space-y-4">
                <div>
                  <label htmlFor="reg-otp" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                    6-Digit Email OTP *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit code"
                      className="w-full pl-10 pr-4 py-3 text-sm tracking-[0.3em] font-bold rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full bg-accent hover:bg-accent-hover text-primary font-black py-3.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{loading ? 'Verifying & Registering...' : 'Verify Email & Complete Registration'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details');
                      setOtp('');
                      setError('');
                      setInfo('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-neutral-muted hover:text-primary cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {step === 'pending' && (
              <div className="space-y-4 text-center py-2">
                <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-black text-primary">
                    Email Verified — Pending Super Admin Approval
                  </h2>
                  <p className="text-xs text-neutral-muted leading-relaxed">
                    Your Sub-Admin registration for <strong className="text-primary">{formData.email}</strong> has been created. You will receive an email once a Super Admin approves your account.
                  </p>
                </div>
                <Link
                  to="/admin/login"
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white font-bold py-3 rounded-lg text-sm transition-colors"
                >
                  <span>Back to Admin Sign In</span>
                  <ArrowRight className="w-4 h-4 text-accent" />
                </Link>
              </div>
            )}

            {step !== 'pending' && (
              <p className="text-center text-xs text-neutral-muted pt-1">
                Already registered?{' '}
                <Link to="/admin/login" className="font-bold text-primary hover:text-accent underline">
                  Sign in here
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
