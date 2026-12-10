import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  KeyRound,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import SEO from '../../components/SEO';
import AdminNav from './AdminNav';
import {
  apiRequest,
  clearAdminSession,
  getAdminToken,
  getStoredAdmin,
  setAdminSession,
} from '../../utils/api';

export default function AdminUsers() {
  const navigate = useNavigate();

  const [currentAdmin, setCurrentAdmin] = useState(() => getStoredAdmin());
  const [admins, setAdmins] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwLoading, setPwLoading] = useState(false);

  const isSuperAdmin = currentAdmin?.role === 'super_admin';

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const meData = await apiRequest('/api/auth/me');
      const token = getAdminToken();
      if (meData?.admin && token) {
        setCurrentAdmin(meData.admin);
        setAdminSession(token, meData.admin);
      }
      if (meData?.admin?.role === 'super_admin') {
        const listData = await apiRequest('/api/auth/admins');
        setAdmins(Array.isArray(listData?.admins) ? listData.admins : []);
      }
    } catch (err) {
      if (/authentication|expired|rejected|pending/i.test(err.message || '')) {
        clearAdminSession();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to load admin access data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return undefined;
    }

    let active = true;
    apiRequest('/api/auth/me')
      .then(async (meData) => {
        if (!active) return;
        if (meData?.admin) {
          setCurrentAdmin(meData.admin);
          setAdminSession(token, meData.admin);
        }
        if (meData?.admin?.role === 'super_admin') {
          const listData = await apiRequest('/api/auth/admins');
          if (active) {
            setAdmins(Array.isArray(listData?.admins) ? listData.admins : []);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        if (/authentication|expired|rejected|pending/i.test(err.message || '')) {
          clearAdminSession();
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(err.message || 'Failed to load admin access data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const counts = useMemo(() => {
    const pending = admins.filter((a) => a.status === 'pending').length;
    const approved = admins.filter((a) => a.status === 'approved').length;
    const rejected = admins.filter((a) => a.status === 'rejected').length;
    return { all: admins.length, pending, approved, rejected };
  }, [admins]);

  const filteredAdmins = useMemo(() => {
    if (statusFilter === 'All') return admins;
    const target = statusFilter.toLowerCase();
    return admins.filter((a) => a.status === target);
  }, [admins, statusFilter]);

  const handleApprove = async (item) => {
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/api/auth/admins/${item.id}/approve`, {
        method: 'PATCH',
      });
      setAdmins((prev) => prev.map((a) => (a.id === item.id ? data.admin : a)));
      setSuccess(data.message || `${item.name} approved.`);
    } catch (err) {
      setError(err.message || 'Failed to approve Sub-Admin.');
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (item) => {
    const reason = window.prompt(`Optional rejection reason for ${item.name}:`, '');
    if (reason === null) return;
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/api/auth/admins/${item.id}/reject`, {
        method: 'PATCH',
        body: { reason: reason.trim() },
      });
      setAdmins((prev) => prev.map((a) => (a.id === item.id ? data.admin : a)));
      setSuccess(data.message || `${item.name} rejected.`);
    } catch (err) {
      setError(err.message || 'Failed to reject account.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleRole = async (item) => {
    const nextRole = item.role === 'super_admin' ? 'sub_admin' : 'super_admin';
    if (
      !window.confirm(
        `Change ${item.name}'s role to ${nextRole === 'super_admin' ? 'Super Admin' : 'Sub-Admin'}?`
      )
    ) {
      return;
    }
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/api/auth/admins/${item.id}/role`, {
        method: 'PATCH',
        body: { role: nextRole },
      });
      setAdmins((prev) => prev.map((a) => (a.id === item.id ? data.admin : a)));
      setSuccess(data.message || 'Role updated.');
    } catch (err) {
      setError(err.message || 'Failed to update role.');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Permanently delete ${item.name} (${item.email})?`)) return;
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/api/auth/admins/${item.id}`, {
        method: 'DELETE',
      });
      setAdmins((prev) => prev.filter((a) => a.id !== item.id));
      setSuccess(data.message || 'Admin removed.');
    } catch (err) {
      setError(err.message || 'Failed to delete admin.');
    } finally {
      setBusyId('');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setPwLoading(true);
    try {
      const data = await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: {
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        },
      });
      setSuccess(data?.message || 'Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light lg:pl-64">
      <SEO
        title="Team & Access | Quora Builders Admin"
        description="Manage Super Admin approvals, Sub-Admins, and account password security."
        noIndex={true}
      />

      <AdminNav />

      <section className="py-6 sm:py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
                {isSuperAdmin ? 'Team Approvals & Security' : 'Account & Security'}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-muted mt-1">
                {isSuperAdmin
                  ? 'Approve or reject Sub-Admin registrations and manage administrator roles.'
                  : 'View your admin role status and update your account password.'}
              </p>
            </div>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white hover:border-primary text-primary text-xs font-bold cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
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

          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {isSuperAdmin && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-primary">
                    Admin & Sub-Admin Accounts ({filteredAdmins.length})
                  </h2>
                  <p className="text-xs text-neutral-muted">
                    {counts.pending} pending approval • {counts.approved} approved
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 bg-neutral-light p-1 rounded-lg border border-gray-200">
                  {[
                    { key: 'All', label: `All (${counts.all})` },
                    { key: 'Pending', label: `Pending (${counts.pending})` },
                    { key: 'Approved', label: `Approved (${counts.approved})` },
                    { key: 'Rejected', label: `Rejected (${counts.rejected})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        statusFilter === tab.key
                          ? 'bg-primary text-accent shadow-sm'
                          : 'text-neutral-muted hover:text-primary'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredAdmins.map((item) => {
                  const isSelf = item.id === currentAdmin?.id;
                  const isBusy = busyId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-neutral-light/60 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-primary">
                            {item.name}
                            {isSelf ? ' (You)' : ''}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              item.role === 'super_admin'
                                ? 'bg-primary text-accent'
                                : 'bg-gray-100 text-primary border border-gray-200'
                            }`}
                          >
                            {item.role === 'super_admin' ? (
                              <ShieldCheck className="w-2.5 h-2.5" />
                            ) : (
                              <Shield className="w-2.5 h-2.5" />
                            )}
                            <span>{item.role === 'super_admin' ? 'Super Admin' : 'Sub-Admin'}</span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              item.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : item.status === 'rejected'
                                  ? 'bg-red-100 text-red-800 border border-red-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                          >
                            {item.status === 'approved' ? (
                              <UserCheck className="w-2.5 h-2.5" />
                            ) : item.status === 'rejected' ? (
                              <UserX className="w-2.5 h-2.5" />
                            ) : (
                              <Clock className="w-2.5 h-2.5" />
                            )}
                            <span>{item.status}</span>
                          </span>
                        </div>
                        <p className="text-xs text-neutral-muted truncate">{item.email}</p>
                        {item.status === 'rejected' && item.rejectionReason && (
                          <p className="text-[11px] text-red-600">
                            Reason: {item.rejectionReason}
                          </p>
                        )}
                      </div>

                      {!isSelf && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {item.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApprove(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          {item.status !== 'rejected' && item.role !== 'super_admin' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReject(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}

                          {item.status === 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleRole(item)}
                              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-accent text-xs font-bold text-primary cursor-pointer disabled:opacity-50"
                            >
                              {item.role === 'super_admin' ? 'Make Sub-Admin' : 'Make Super Admin'}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(item)}
                            className="p-2 rounded-lg text-neutral-muted hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                            title="Delete account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {filteredAdmins.length === 0 && (
                  <div className="p-8 text-center text-sm text-neutral-muted">
                    No accounts match this filter.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Change Password Card (available to all signed-in admins) */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/5 text-primary">
                <KeyRound className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-primary">
                  Change My Password
                </h2>
                <p className="text-xs text-neutral-muted">
                  Update the password for {currentAdmin?.email || 'your account'}.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                  }
                  placeholder="Current password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  placeholder="Repeat new password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={pwLoading}
                  className="px-6 py-2.5 bg-primary hover:bg-primary-light text-white font-bold text-xs rounded-lg shadow transition-colors cursor-pointer disabled:opacity-60"
                >
                  {pwLoading ? 'Updating Password...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
