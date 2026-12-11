import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  IndianRupee,
  PackageCheck,
  Shield,
  ShoppingBag,
  Truck,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { StatCard } from '../components/common/StatCard';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  adminResolveReport,
  adminToggleUserSuspension,
  adminUpdateDeliverySettings,
  adminUpdatePartnerApproval,
  adminUpdateProductStatus,
  adminUpdateResourceStatus,
  adminUpdateUserVerification,
  fetchAdminOverview,
} from '../services/adminService';
import { cancelDeliveryRequest } from '../services/deliveryService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const TABS = [
  { id: 'overview', label: 'Analytics' },
  { id: 'students', label: 'Students & Verification' },
  { id: 'partners', label: 'Delivery Partners' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'resources', label: 'Study Resources' },
  { id: 'deliveries', label: 'Delivery Monitor' },
  { id: 'reports', label: 'Reports & Copyright' },
  { id: 'fees', label: 'Delivery Fees' },
];

export function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard');
  const { authUser } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [feeEdits, setFeeEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const overview = await fetchAdminOverview();
      setData(overview);
      const initialFees = {};
      for (const s of overview.settings) {
        initialFees[s.id] = {
          base_delivery_fee: String(s.base_delivery_fee),
          distance_surcharge: String(s.distance_surcharge),
          platform_fee_percent: String(s.platform_fee_percent),
          require_manual_verification: Boolean(s.require_manual_verification),
        };
      }
      setFeeEdits(initialFees);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel('admin-live-overview')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, loadAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_partners' }, loadAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_requests' }, loadAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, loadAdminData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAdminData]);

  const runAction = async (fn, successTitle) => {
    try {
      await fn();
      toast.success(successTitle, 'Changes saved to database.');
      loadAdminData();
    } catch (err) {
      toast.error('Admin action failed', err.message);
    }
  };

  const totalPayouts =
    data?.transactions?.reduce((acc, t) => acc + Number(t.partner_payout || 0), 0) || 0;
  const openReportsCount =
    data?.reports?.filter((r) => ['open', 'under_review'].includes(r.status)).length || 0;

  return (
    <AppShell
      title="Admin Dashboard"
      subtitle="Verify members, approve delivery partners, enforce copyright rules, and configure fees"
      actions={
        <Badge variant="navy">
          <Shield className="w-3.5 h-3.5 text-[#FF6B4A]" />
          Campus Administrator
        </Badge>
      }
    >
      <ErrorBanner message={error} onRetry={loadAdminData} />

      <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === t.id
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
            {t.id === 'reports' && openReportsCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#FF6B4A] text-white text-[10px]">
                {openReportsCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <LoadingState message="Loading administration console..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Registered Students"
                  value={data.users.length}
                  hint={`${data.users.filter((u) => u.verification_status === 'pending').length} awaiting verification`}
                  icon={Users}
                  accent="blue"
                />
                <StatCard
                  label="Approved Partners"
                  value={data.partners.filter((p) => p.approval_status === 'approved').length}
                  hint={`${data.partners.filter((p) => p.approval_status === 'pending').length} pending approval`}
                  icon={Truck}
                  accent="coral"
                />
                <StatCard
                  label="Marketplace Listings"
                  value={data.products.length}
                  hint={`${data.products.filter((p) => p.status === 'available').length} active listings`}
                  icon={ShoppingBag}
                  accent="navy"
                />
                <StatCard
                  label="Verified Delivery Payouts"
                  value={formatCurrency(totalPayouts)}
                  hint={`${data.transactions.length} completed deliveries`}
                  icon={IndianRupee}
                  accent="green"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  label="Study Resources"
                  value={data.resources.length}
                  hint={`${data.resources.filter((r) => r.status === 'active').length} active PDFs`}
                  icon={BookOpen}
                  accent="blue"
                />
                <StatCard
                  label="Total Delivery Requests"
                  value={data.deliveries.length}
                  hint={`${data.deliveries.filter((d) => d.status === 'Delivered').length} delivered`}
                  icon={PackageCheck}
                  accent="green"
                />
                <StatCard
                  label="Open Reports"
                  value={openReportsCount}
                  hint="Copyright & safety queue"
                  icon={AlertTriangle}
                  accent="amber"
                />
              </div>
            </div>
          )}

          {/* STUDENTS */}
          {tab === 'students' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Student</th>
                      <th className="px-5 py-3.5 font-semibold">Campus &amp; Hostel</th>
                      <th className="px-5 py-3.5 font-semibold">Email</th>
                      <th className="px-5 py-3.5 font-semibold">Verification</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B1F3A]">{u.full_name}</p>
                          <p className="text-xs text-slate-500">
                            {u.email} &bull; {u.course_branch} ({u.semester})
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          <p className="font-medium">{u.college_name}</p>
                          <p>{u.hostel_name}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={u.email_verified ? 'green' : 'amber'}>
                            {u.email_verified ? 'Email Verified' : 'Unverified'}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            <Badge variant={statusToBadgeVariant(u.verification_status)}>
                              {u.verification_status}
                            </Badge>
                            {u.is_suspended && <Badge variant="red">Suspended</Badge>}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {u.verification_status !== 'verified' && (
                            <Button
                              size="sm"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateUserVerification(u.id, 'verified'),
                                  'Member Verified'
                                )
                              }
                            >
                              Verify
                            </Button>
                          )}
                          {u.verification_status === 'pending' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateUserVerification(u.id, 'rejected'),
                                  'Member Rejected'
                                )
                              }
                            >
                              Reject
                            </Button>
                          )}
                          {u.role !== 'admin' && (
                            <Button
                              size="sm"
                              variant={u.is_suspended ? 'secondary' : 'danger'}
                              onClick={() =>
                                runAction(
                                  () => adminToggleUserSuspension(u.id, !u.is_suspended),
                                  u.is_suspended ? 'Account Restored' : 'Account Suspended'
                                )
                              }
                            >
                              {u.is_suspended ? 'Restore' : 'Suspend'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PARTNERS */}
          {tab === 'partners' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Partner</th>
                      <th className="px-5 py-3.5 font-semibold">Student ID &amp; Mode</th>
                      <th className="px-5 py-3.5 font-semibold">Approval</th>
                      <th className="px-5 py-3.5 font-semibold">Deliveries / Earned</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.partners.map((p) => (
                      <tr key={p.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B1F3A]">{p.user?.full_name}</p>
                          <p className="text-xs text-slate-500">{p.user?.hostel_name}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          <p className="font-mono font-semibold">{p.student_id_reference}</p>
                          <p>{p.transport_mode}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={statusToBadgeVariant(p.approval_status)}>
                            {p.approval_status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-[#0B1F3A]">
                          {p.total_deliveries} &bull; {formatCurrency(p.total_earnings)}
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {p.approval_status !== 'approved' && (
                            <Button
                              size="sm"
                              onClick={() =>
                                runAction(
                                  () => adminUpdatePartnerApproval(p.id, 'approved', authUser.id),
                                  'Partner Approved'
                                )
                              }
                            >
                              Approve
                            </Button>
                          )}
                          {p.approval_status !== 'suspended' && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                runAction(
                                  () => adminUpdatePartnerApproval(p.id, 'suspended', authUser.id),
                                  'Partner Suspended'
                                )
                              }
                            >
                              Suspend
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MARKETPLACE */}
          {tab === 'marketplace' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Item</th>
                      <th className="px-5 py-3.5 font-semibold">Seller</th>
                      <th className="px-5 py-3.5 font-semibold">Price</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.products.map((item) => (
                      <tr key={item.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B1F3A]">{item.title}</p>
                          <p className="text-xs text-slate-500">
                            {item.category} &bull; {item.subcategory}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {item.seller?.full_name}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(item.price)}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant={statusToBadgeVariant(item.status)}>{item.status}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {item.status !== 'removed' ? (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateProductStatus(item.id, 'removed'),
                                  'Listing Removed'
                                )
                              }
                            >
                              Remove
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateProductStatus(item.id, 'available'),
                                  'Listing Restored'
                                )
                              }
                            >
                              Restore
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DIGITAL RESOURCES */}
          {tab === 'resources' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Resource</th>
                      <th className="px-5 py-3.5 font-semibold">Uploader</th>
                      <th className="px-5 py-3.5 font-semibold">Downloads</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.resources.map((res) => (
                      <tr key={res.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B1F3A]">{res.title}</p>
                          <p className="text-xs text-slate-500">
                            {res.subject} &bull; {res.semester} &bull; {res.resource_type}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {res.uploader?.full_name}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold">{res.downloads_count}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant={statusToBadgeVariant(res.status)}>{res.status}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <a
                            href={res.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#2563EB] hover:underline mr-2"
                          >
                            Inspect PDF
                          </a>
                          {res.status !== 'removed' ? (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateResourceStatus(res.id, 'removed'),
                                  'Resource Removed'
                                )
                              }
                            >
                              Remove
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                runAction(
                                  () => adminUpdateResourceStatus(res.id, 'active'),
                                  'Resource Restored'
                                )
                              }
                            >
                              Restore
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DELIVERY MONITOR */}
          {tab === 'deliveries' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Order</th>
                      <th className="px-5 py-3.5 font-semibold">Student &rarr; Partner</th>
                      <th className="px-5 py-3.5 font-semibold">Fee</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.deliveries.map((d) => (
                      <tr key={d.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B1F3A]">
                            {d.platform} ({d.order_reference})
                          </p>
                          <p className="text-xs text-slate-500">
                            {d.pickup_point} &rarr; {d.hostel_name} #{d.room_number}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {d.requester?.full_name} &rarr;{' '}
                          <span className="font-semibold">{d.partner?.full_name || 'Unassigned'}</span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(d.fee_amount)}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {!['Delivered', 'Cancelled'].includes(d.status) && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                runAction(
                                  () => cancelDeliveryRequest(d.id, 'Cancelled by campus admin'),
                                  'Delivery Cancelled'
                                )
                              }
                            >
                              Cancel
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS & COPYRIGHT */}
          {tab === 'reports' && (
            <div className="space-y-4">
              {data.reports.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No reports or copyright complaints filed.
                </div>
              ) : (
                data.reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="navy" className="uppercase">
                          {rep.target_type}
                        </Badge>
                        <Badge variant={statusToBadgeVariant(rep.status)}>{rep.status}</Badge>
                        <span className="text-xs text-slate-400">
                          {formatDateTime(rep.created_at)}
                        </span>
                      </div>
                      <p className="font-bold text-[#0B1F3A]">{rep.reason}</p>
                      <p className="text-xs text-slate-600">{rep.details}</p>
                      <p className="text-[11px] text-slate-400">
                        Reported by: {rep.reporter?.full_name} ({rep.reporter?.email})
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={() =>
                          runAction(
                            () =>
                              adminResolveReport(rep.id, {
                                status: 'resolved',
                                adminNotes: 'Action taken by admin.',
                                adminUserId: authUser.id,
                              }),
                            'Report Resolved'
                          )
                        }
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          runAction(
                            () =>
                              adminResolveReport(rep.id, {
                                status: 'dismissed',
                                adminNotes: 'No violation found.',
                                adminUserId: authUser.id,
                              }),
                            'Report Dismissed'
                          )
                        }
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* DELIVERY FEES */}
          {tab === 'fees' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.settings.map((s) => {
                const edit = feeEdits[s.id] || {};
                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4"
                  >
                    <div>
                      <h3 className="font-bold text-[#0B1F3A]">
                        {s.campus?.name || 'Campus Settings'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Configure campus delivery pricing &amp; verification policy
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Base Delivery Fee (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={edit.base_delivery_fee ?? ''}
                          onChange={(e) =>
                            setFeeEdits((prev) => ({
                              ...prev,
                              [s.id]: { ...prev[s.id], base_delivery_fee: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Distance Surcharge (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={edit.distance_surcharge ?? ''}
                          onChange={(e) =>
                            setFeeEdits((prev) => ({
                              ...prev,
                              [s.id]: { ...prev[s.id], distance_surcharge: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Platform Fee (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={edit.platform_fee_percent ?? ''}
                          onChange={(e) =>
                            setFeeEdits((prev) => ({
                              ...prev,
                              [s.id]: { ...prev[s.id], platform_fee_percent: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(edit.require_manual_verification)}
                            onChange={(e) =>
                              setFeeEdits((prev) => ({
                                ...prev,
                                [s.id]: {
                                  ...prev[s.id],
                                  require_manual_verification: e.target.checked,
                                },
                              }))
                            }
                          />
                          Require Admin Approval
                        </label>
                      </div>
                    </div>

                    <Button
                      onClick={() =>
                        runAction(
                          () => adminUpdateDeliverySettings(s.id, edit, authUser.id),
                          'Delivery Settings Updated'
                        )
                      }
                    >
                      Save Campus Fee Settings
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
