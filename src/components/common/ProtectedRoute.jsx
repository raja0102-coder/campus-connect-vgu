import { MailCheck, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { logoutStudent, resendVerificationEmail } from '../../services/authService';
import { Button } from './Button';
import { ConfigNotice } from './ConfigNotice';
import { LoadingState } from './LoadingState';

export function ProtectedRoute({ children, requireVerified = true, requireAdmin = false }) {
  const {
    isSupabaseConfigured,
    isAuthenticated,
    isEmailVerified,
    isCampusApproved,
    isVerifiedMember,
    isAdmin,
    profile,
    authUser,
    loading,
    refreshProfile,
  } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [resending, setResending] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-6">
        <ConfigNotice />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <LoadingState message="Verifying your campus session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (profile?.is_suspended) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-6 text-center shadow-sm">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">Account Suspended</h2>
          <p className="text-sm text-slate-600 mt-2">
            Your Campus Connect account has been suspended by campus administration. Contact your campus support desk for review.
          </p>
          <Button variant="secondary" className="mt-5" onClick={() => logoutStudent()}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireVerified && !isVerifiedMember) {
    const handleResend = async () => {
      try {
        setResending(true);
        await resendVerificationEmail(authUser.email);
        toast.success('Verification Email Sent', `Check ${authUser.email} for your confirmation link.`);
      } catch (err) {
        toast.error('Failed to resend email', err.message);
      } finally {
        setResending(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 p-7 shadow-sm space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <MailCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0B1F3A]">Campus Verification Required</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Only verified and approved campus members can access Campus Marketplace, Digital Study Resources, and Campus Delivery services.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-700">1. Student Email Verification</span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  isEmailVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isEmailVerified ? 'Verified' : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-700">2. Campus Admin Membership Approval</span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  isCampusApproved
                    ? 'bg-emerald-100 text-emerald-700'
                    : profile?.verification_status === 'rejected'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {profile?.verification_status === 'rejected'
                  ? 'Rejected'
                  : isCampusApproved
                  ? 'Approved'
                  : 'Pending Review'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {!isEmailVerified && (
              <Button loading={resending} onClick={handleResend}>
                Resend Verification Email
              </Button>
            )}
            <Button variant="secondary" onClick={refreshProfile}>
              Refresh Status
            </Button>
            <Link to="/profile">
              <Button variant="ghost">View Profile</Button>
            </Link>
            <Button variant="ghost" onClick={() => logoutStudent()}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
