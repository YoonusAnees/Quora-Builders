import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import SEO from '../../components/SEO';
import { apiRequest, getAdminToken } from '../../utils/api';

export default function AdminResetPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'password' | 'done'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const sendOtp = async () => {
    const data = await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      token: null,
      body: { email },
    });
    setInfo(
      data?.message ||
        'If an account with that email exists, a 6-digit password reset OTP has been sent.'
    );
    setResendCooldown(60);
    setStep('otp');
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await sendOtp();
    } catch (err) {
      setError(err.message || 'Unable to send password reset OTP.');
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
      await sendOtp();
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/verify-reset-otp', {
        method: 'POST',
        token: null,
        body: { email, otp: otp.trim() },
      });
      setInfo(data?.message || 'OTP verified. Enter your new password.');
      setStep('password');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        token: null,
        body: {
          email,
          otp: otp.trim(),
          newPassword,
        },
      });
      setInfo(data?.message || 'Password reset successfully.');
      setStep('done');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Reset Password | Quora Builders Admin"
        description="Reset your Quora Builders administrator password via email OTP."
        noIndex={true}
      />

      <section className="min-h-screen bg-[#07111f] py-8 px-4 sm:py-12 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-primary text-white p-5 sm:p-8 border-b border-primary-light">
            <div className="inline-flex items-center gap-2 text-accent text-xs font-black uppercase tracking-widest mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Account Recovery</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Reset Password</h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-1">
              {step === 'email' && 'Enter your registered email to receive a 6-digit reset OTP.'}
              {step === 'otp' && `Enter the 6-digit OTP sent to ${email}.`}
              {step === 'password' && 'Choose a strong new password for your admin account.'}
              {step === 'done' && 'Your password has been updated.'}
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

            {info && step !== 'done' && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{info}</span>
              </div>
            )}

            {step === 'email' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                    Registered Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@quorabuilders.com"
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{loading ? 'Sending OTP...' : 'Send Password Reset OTP'}</span>
                  <ArrowRight className="w-4 h-4 text-accent" />
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label htmlFor="reset-otp" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                    6-Digit OTP Code *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-otp"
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
                  <span>{loading ? 'Verifying OTP...' : 'Verify OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      setError('');
                      setInfo('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-neutral-muted hover:text-primary cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change Email</span>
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

            {step === 'password' && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label htmlFor="reset-new-pass" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                    New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-new-pass"
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-confirm-pass" className="block text-xs font-extrabold uppercase text-primary mb-1.5 tracking-wider">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-confirm-pass"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{loading ? 'Updating Password...' : 'Save New Password'}</span>
                  <ArrowRight className="w-4 h-4 text-accent" />
                </button>
              </form>
            )}

            {step === 'done' && (
              <div className="space-y-4 text-center py-2">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-black text-primary">Password Reset Complete</h2>
                  <p className="text-xs text-neutral-muted leading-relaxed">
                    {info || 'You can now sign in with your new password.'}
                  </p>
                </div>
                <Link
                  to="/admin/login"
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white font-bold py-3 rounded-lg text-sm transition-colors"
                >
                  <span>Sign In Now</span>
                  <ArrowRight className="w-4 h-4 text-accent" />
                </Link>
              </div>
            )}

            {step !== 'done' && (
              <p className="text-center text-xs text-neutral-muted pt-1">
                Remembered your password?{' '}
                <Link to="/admin/login" className="font-bold text-primary hover:text-accent underline">
                  Back to Sign In
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
