import { CheckCircle2, MapPin, PackageCheck, Phone, PlusCircle, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { DeliveryTimeline } from '../components/delivery/DeliveryTimeline';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  cancelDeliveryRequest,
  confirmDeliveryCompletion,
  fetchMyDeliveryRequests,
} from '../services/deliveryService';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

export function DeliveryTrackingPage() {
  useDocumentTitle('Delivery Tracking');
  const { id: routeId } = useParams();
  const { authUser } = useAuth();
  const { toast } = useToast();

  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(routeId || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadRequests = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const rows = await fetchMyDeliveryRequests(authUser.id);
      setRequests(rows);
      if (!selectedId && rows.length > 0) {
        setSelectedId(rows[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser, selectedId]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (routeId) setSelectedId(routeId);
  }, [routeId]);

  useEffect(() => {
    if (!authUser || !isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`tracking-${authUser.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'delivery_requests',
          filter: `requester_id=eq.${authUser.id}`,
        },
        () => {
          loadRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authUser, loadRequests]);

  const active = requests.find((r) => r.id === selectedId) || requests[0];

  const handleConfirm = async (reqId) => {
    try {
      setBusyId(reqId);
      await confirmDeliveryCompletion(reqId);
      toast.success(
        'Delivery Confirmed!',
        'Delivery fee recorded and partner earnings have been updated.'
      );
      loadRequests();
    } catch (err) {
      toast.error('Confirmation failed', err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (reqId) => {
    if (!window.confirm('Cancel this delivery request?')) return;
    try {
      setBusyId(reqId);
      await cancelDeliveryRequest(reqId, 'Cancelled by student');
      toast.info('Request Cancelled', 'Your delivery request has been cancelled.');
      loadRequests();
    } catch (err) {
      toast.error('Cannot cancel request', err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell
      title="Delivery Tracking"
      subtitle="Track live status from main gate collection to your hostel room"
      actions={
        <Link to="/delivery/request">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" />
            New Delivery Request
          </Button>
        </Link>
      }
    >
      <ErrorBanner message={error} onRetry={loadRequests} />

      {loading ? (
        <LoadingState message="Loading delivery tracking..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No delivery requests yet"
          description="Request a student delivery partner to collect your online orders from the main gate."
          action={
            <Link to="/delivery/request">
              <Button>Deliver My Package</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Request List */}
          <div className="lg:col-span-5 space-y-3">
            {requests.map((req) => {
              const isSelected = active?.id === req.id;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedId(req.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#2563EB] ring-2 ring-blue-100 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#0B1F3A]">
                      {req.platform} &bull; {req.order_reference}
                    </span>
                    <Badge variant={statusToBadgeVariant(req.status)}>{req.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                    {req.package_description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5">
                    <span>
                      {req.pickup_point} &rarr; {req.hostel_name}
                    </span>
                    <span className="font-semibold text-[#0B1F3A]">
                      {formatCurrency(req.fee_amount)} &bull; {formatRelativeTime(req.created_at)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Timeline & Actions */}
          {active && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-6 h-fit">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#0B1F3A]">
                      {active.platform} Package
                    </h2>
                    <Badge variant={statusToBadgeVariant(active.status)}>{active.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Ref: <span className="font-mono font-medium">{active.order_reference}</span>{' '}
                    &bull; Fee: <span className="font-semibold">{formatCurrency(active.fee_amount)}</span>
                  </p>
                </div>

                {['Picked Up', 'Out for Delivery'].includes(active.status) && (
                  <Button
                    variant="coral"
                    loading={busyId === active.id}
                    onClick={() => handleConfirm(active.id)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Confirm Successful Delivery
                  </Button>
                )}

                {['Pending', 'Searching for Partner', 'Accepted'].includes(active.status) && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={busyId === active.id}
                    onClick={() => handleCancel(active.id)}
                  >
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Cancel Request
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-slate-500">Pickup Point</p>
                  <p className="font-semibold text-[#0B1F3A] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                    {active.pickup_point}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-slate-500">Destination Hostel</p>
                  <p className="font-semibold text-[#0B1F3A]">
                    {active.hostel_name}
                    {active.hostel_category ? ` (${active.hostel_category})` : ''}
                  </p>
                  <p className="text-slate-600">
                    {active.building_number}, Room {active.room_number}
                  </p>
                </div>
              </div>

              {active.partner && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-[#2563EB]">
                      Assigned Campus Partner
                    </p>
                    <p className="text-sm font-bold text-[#0B1F3A] mt-0.5">
                      {active.partner.full_name}
                    </p>
                    <p className="text-xs text-slate-600">{active.partner.hostel_name}</p>
                  </div>
                  {active.partner.phone && (
                    <a
                      href={`tel:${active.partner.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-blue-200 text-xs font-semibold text-[#0B1F3A]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                      {active.partner.phone}
                    </a>
                  )}
                </div>
              )}

              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">Live Delivery Timeline</h3>
                <DeliveryTimeline request={active} />
              </div>

              {active.delivery_instructions && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                  <span className="font-semibold text-[#0B1F3A]">Instructions: </span>
                  {active.delivery_instructions}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
