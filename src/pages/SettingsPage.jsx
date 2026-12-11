import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { logoutStudent, updatePassword } from '../services/authService';
import { validatePassword } from '../utils/validators';

export function SettingsPage() {
  useDocumentTitle('Settings');
  const { authUser, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    const err = validatePassword(password);
    if (err) {
      setError(err);
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSaving(true);
      await updatePassword(password);
      setPassword('');
      setConfirm('');
      toast.success('Password Updated', 'Your account password has been changed.');
    } catch (e2) {
      setError(e2.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutStudent();
      toast.info('Logged Out', 'See you around campus!');
      navigate('/login');
    } catch (err) {
      toast.error('Logout failed', err.message);
    }
  };

  return (
    <AppShell
      title="Settings"
      subtitle="Manage security, password, and active session preferences"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Account Verification &amp; Campus Access
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <p>
              <span className="font-semibold">Registered Email:</span> {authUser?.email}
            </p>
            <p>
              <span className="font-semibold">College:</span> {profile?.college_name}
            </p>
            <p>
              <span className="font-semibold">Verification Status:</span>{' '}
              {profile?.verification_status}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <KeyRound className="w-4 h-4 text-[#2563EB]" />
            Change Password
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handlePasswordChange} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, letters & numbers"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                required
              />
            </div>

            <Button type="submit" loading={saving}>
              Update Password
            </Button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-bold text-sm text-[#0B1F3A]">Sign Out of Campus Connect</p>
            <p className="text-xs text-slate-500">End your authenticated session on this device.</p>
          </div>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
