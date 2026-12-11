import {
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  acceptDeliveryRequest,
  fetchOpenCampusRequests,
  fetchPartnerAssignedDeliveries,
  registerAsDeliveryPartner,
  rejectDeliveryRequest,
  updateDeliveryProgress,
  updatePartnerAvailability,
} from '../services/deliveryService';
import { PARTNER_AVAILABILITY, TRANSPORT_MODES } from '../utils/constants';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';
import { validateRequired } from '../utils/validators';

export function PartnerDashboardPage() {
  useDocumentTitle('Delivery Partner Dashboard');
  const { authUser, profile, partnerProfile, refreshPartnerProfile } = useAuth();
  const { toast } = useToast();

  // Application state for non-partners
  const [appForm, setAppForm] = useState({
    transportMode: TRANSPORT_MODES[3],
    preferredZones: profile?.hostel_name || '',
    studentIdReference: '',
    motivationNote: '',
  });
  const [applying, setApplying] = useState(false);

  // Dashboard state for approved partners
  const [openRequests, setOpenRequests] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadPartnerData = useCallback(async () => {
    if (!authUser || !profile?.campus_id || partnerProfile?.approval_status !== 'approved') {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const [openRows, assignedRows] = await Promise.all([
        fetchOpenCampusRequests(profile.campus_id),
        fetchPartnerAssignedDeliveries(authUser.id),
      ]);
      setOpenRequests(openRows);
      setMyDeliveries(assignedRows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser, profile?.campus_id, partnerProfile?.approval_status]);

  useEffect(() => {
    loadPartnerData();
  }, [loadPartnerData]);

  useEffect(() => {
    if (!profile?.campus_id || partnerProfile?.approval_status !== 'approved' || !isSupabaseConfigured || !supabase) {
      return;
    }
    const channel = supabase
      .channel(`partner-feed-${profile.campus_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'delivery_requests',
          filter: `campus_id=eq.${profile.campus_id}`,
        },
        () => {
          loadPartnerData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.campus_id, partnerProfile?.approval_status, loadPartnerData]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    const err = validateRequired(appForm.studentIdReference, 'College ID / Roll number');
    if (err) {
      setError(err);
      return;
    }

    try {
      setApplying(true);
      await registerAsDeliveryPartner({
        userId: authUser.id,
        campusId: profile.campus_id,
        transportMode: appForm.transportMode,
        preferredZones: appForm.preferredZones
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        studentIdReference: appForm.studentIdReference,
        motivationNote: appForm.motivationNote,
      });
      await refreshPartnerProfile();
      toast.success(
        'Partner Application Submitted',
        'Campus admin will review and approve your delivery partner profile.'
      );
    } catch (e2) {
      setError(e2.message);
    } finally {
      setApplying(false);
    }
  };

  const handleAvailabilityChange = async (nextStatus) => {
    try {
      setUpdatingStatus(true);
      await updatePartnerAvailability(authUser.id, nextStatus);
      await refreshPartnerProfile();
      toast.success('Availability Updated', `You are now ${nextStatus}.`);
    } catch (err) {
      toast.error('Status update failed', err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      setBusyId(requestId);
      await acceptDeliveryRequest(requestId);
      toast.success('Delivery Accepted', 'Collect the package from the pickup point.');
      loadPartnerData();
    } catch (err) {
      toast.error('Unable to accept', err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setBusyId(requestId);
      await rejectDeliveryRequest(requestId);
      toast.info('Request Rejected', 'This request has been removed from your partner queue.');
      loadPartnerData();
    } catch (err) {
      toast.error('Unable to reject request', err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleProgress = async (requestId, nextStatus) => {
    try {
      setBusyId(requestId);
      await updateDeliveryProgress(requestId, nextStatus);
      toast.success('Status Updated', `Delivery marked as ${nextStatus}.`);
      loadPartnerData();
    } catch (err) {
      toast.error('Failed to update status', err.message);
    } finally {
      setBusyId(null);
    }
  };

  const visibleOpen = openRequests.filter(
    (r) =>
      r.requester_id !== authUser?.id && !(r.rejected_by || []).includes(authUser?.id)
  );
  const activeAssigned = myDeliveries.filter(
    (d) => !['Delivered', 'Cancelled'].includes(d.status)
  );

  return (
    <AppShell
      title="Delivery Partner Dashboard"
      subtitle="Accept campus package deliveries and earn verified payouts"
      actions={
        partnerProfile?.approval_status === 'approved' && (
          <Link to="/partner/earnings">
            <Button variant="secondary" size="sm">
              <IndianRupee className="w-4 h-4 text-emerald-600" />
              Earnings Dashboard
            </Button>
          </Link>
        )
      }
    >
      <ErrorBanner message={error} onRetry={loadPartnerData} />

      {/* Case 1: Not yet registered */}
      {!partnerProfile ? (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF4F1] text-[#FF6B4A] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">
                Become a Campus Delivery Partner
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Help peers receive their parcels inside hostels while walking between classes and
                earn ₹20+ per verified delivery.
              </p>
            </div>
          </div>

          <form onSubmit={handleApply} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  College ID / Roll Number *
                </label>
                <input
                  type="text"
                  value={appForm.studentIdReference}
                  onChange={(e) =>
                    setAppForm((p) => ({ ...p, studentIdReference: e.target.value }))
                  }
                  placeholder="e.g. 2024BCS042"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Transport Mode *
                </label>
                <select
                  value={appForm.transportMode}
                  onChange={(e) => setAppForm((p) => ({ ...p, transportMode: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {TRANSPORT_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Hostels / Delivery Zones (comma separated)
              </label>
              <input
                type="text"
                value={appForm.preferredZones}
                onChange={(e) => setAppForm((p) => ({ ...p, preferredZones: e.target.value }))}
                placeholder="e.g. Yamuna Hostel, Narmada Hostel, Main Gate"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Short Note for Campus Admin (Optional)
              </label>
              <textarea
                rows={3}
                value={appForm.motivationNote}
                onChange={(e) => setAppForm((p) => ({ ...p, motivationNote: e.target.value }))}
                placeholder="Share your usual free slots or hostel block..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <Button type="submit" loading={applying} size="lg" className="w-full">
              Submit Partner Application
            </Button>
          </form>
        </div>
      ) : partnerProfile.approval_status !== 'approved' ? (
        /* Case 2: Pending or Suspended */
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-7 text-center space-y-4">
          <Clock className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="text-xl font-bold text-[#0B1F3A]">
            Partner Status: {partnerProfile.approval_status.toUpperCase()}
          </h2>
          <p className="text-sm text-slate-600">
            {partnerProfile.approval_status === 'pending'
              ? 'Your application is awaiting campus administrator approval. Once approved, you can toggle Available and accept hostel deliveries.'
              : 'Your delivery partner access is currently suspended. Contact campus admin for assistance.'}
          </p>
          <Button variant="secondary" onClick={refreshPartnerProfile}>
            Refresh Application Status
          </Button>
        </div>
      ) : loading ? (
        <LoadingState message="Loading partner dispatch board..." />
      ) : (
        /* Case 3: Approved Partner */
        <div className="space-y-6">
          {/* Availability Control Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-[#0B1F3A]">Approved Campus Partner</p>
                  <Badge variant={statusToBadgeVariant(partnerProfile.availability_status)}>
                    {partnerProfile.availability_status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {partnerProfile.total_deliveries} verified deliveries &bull; Total verified
                  earnings: {formatCurrency(partnerProfile.total_earnings)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {PARTNER_AVAILABILITY.map((st) => {
                const active = partnerProfile.availability_status === st.value;
                return (
                  <button
                    key={st.value}
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleAvailabilityChange(st.value)}
                    title={st.description}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Incoming Requests Feed */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#0B1F3A]">
                  Incoming Delivery Requests ({visibleOpen.length})
                </h3>
              </div>

              {visibleOpen.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No open delivery requests right now"
                  description="Keep your status on Available to receive real-time notifications when students post new gate parcels."
                />
              ) : (
                <div className="space-y-3">
                  {visibleOpen.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0B1F3A]">{req.platform}</span>
                            <Badge variant={statusToBadgeVariant(req.status)}>{req.status}</Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Requested by {req.requester?.full_name} &bull;{' '}
                            {formatRelativeTime(req.created_at)}
                          </p>
                        </div>
                        <span className="text-lg font-extrabold text-emerald-700 font-display">
                          {formatCurrency(req.fee_amount)}
                        </span>
                      </div>

                      <p className="text-sm text-slate-700">{req.package_description}</p>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block">Pickup Point</span>
                          <span className="font-semibold text-[#0B1F3A]">{req.pickup_point}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Destination</span>
                          <span className="font-semibold text-[#0B1F3A] block">
                            {req.hostel_name}
                            {req.hostel_category ? ` (${req.hostel_category})` : ''}
                          </span>
                          <span className="text-[11px] text-slate-600">
                            {req.building_number}, Room {req.room_number}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pt-1">
                        <Button
                          className="flex-1"
                          loading={busyId === req.id}
                          onClick={() => handleAccept(req.id)}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Accept Delivery
                        </Button>
                        <Button
                          variant="secondary"
                          disabled={busyId === req.id}
                          onClick={() => handleReject(req.id)}
                        >
                          <XCircle className="w-4 h-4 text-slate-500" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Assigned Deliveries */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#0B1F3A]">
                  My Active Deliveries ({activeAssigned.length})
                </h3>
                <Link to="/delivery/history" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Delivery History
                </Link>
              </div>

              {activeAssigned.length === 0 ? (
                <EmptyState
                  icon={Truck}
                  title="No active deliveries assigned"
                  description="Accept an incoming request from the feed to start fulfilling a campus delivery."
                />
              ) : (
                <div className="space-y-3">
                  {activeAssigned.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white rounded-2xl border border-blue-200 p-5 space-y-3.5 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0B1F3A]">
                              {req.platform} ({req.order_reference})
                            </span>
                            <Badge variant={statusToBadgeVariant(req.status)}>{req.status}</Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Student: {req.requester?.full_name}
                          </p>
                        </div>
                        <span className="font-bold text-[#0B1F3A]">
                          {formatCurrency(req.fee_amount)}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 space-y-1">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                          Pickup: <span className="font-semibold">{req.pickup_point}</span> &rarr;
                          Drop:{' '}
                          <span className="font-semibold">
                            {req.hostel_name}
                            {req.hostel_category ? ` (${req.hostel_category})` : ''},{' '}
                            {req.building_number}, Room {req.room_number}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          Student Phone: <span className="font-semibold">{req.contact_phone}</span>
                        </p>
                        {req.delivery_instructions && (
                          <p className="text-slate-500 italic">Note: {req.delivery_instructions}</p>
                        )}
                      </div>

                      <div className="pt-1 flex flex-wrap gap-2">
                        {req.status === 'Accepted' && (
                          <Button
                            className="w-full"
                            loading={busyId === req.id}
                            onClick={() => handleProgress(req.id, 'Picked Up')}
                          >
                            Mark Picked Up from Gate
                          </Button>
                        )}
                        {req.status === 'Picked Up' && (
                          <Button
                            className="w-full"
                            variant="coral"
                            loading={busyId === req.id}
                            onClick={() => handleProgress(req.id, 'Out for Delivery')}
                          >
                            Mark Out for Delivery
                          </Button>
                        )}
                        {req.status === 'Out for Delivery' && (
                          <div className="w-full p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-center font-medium">
                            Hand over the package and ask {req.requester?.full_name} to tap
                            &ldquo;Confirm Successful Delivery&rdquo; so your payout is verified.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
