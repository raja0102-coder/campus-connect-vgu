import {
  ArrowRight,
  Bell,
  BookOpen,
  ClipboardList,
  IndianRupee,
  PackageCheck,
  PlusCircle,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { StatCard } from '../components/common/StatCard';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  computeEarningsBreakdown,
  fetchMyDeliveryRequests,
  fetchPartnerTransactions,
} from '../services/deliveryService';
import {
  fetchMyListings,
  fetchMyPurchases,
  fetchUserInquiries,
} from '../services/marketplaceService';
import { fetchMyUploadedResources } from '../services/resourcesService';
import { formatCurrency, formatRelativeTime, getInitials } from '../utils/formatters';

export function StudentDashboardPage() {
  useDocumentTitle('Student Dashboard');
  const { authUser, profile, partnerProfile } = useAuth();
  const { notifications, unreadCount } = useNotifications();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({
    listings: [],
    purchases: [],
    inquiries: [],
    resources: [],
    deliveries: [],
    earnings: { totalDeliveries: 0, totalEarnings: 0 },
  });

  const loadDashboard = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const [listings, purchases, inquiries, resources, deliveries, transactions] = await Promise.all([
        fetchMyListings(authUser.id),
        fetchMyPurchases(authUser.id),
        fetchUserInquiries(authUser.id),
        fetchMyUploadedResources(authUser.id),
        fetchMyDeliveryRequests(authUser.id),
        fetchPartnerTransactions(authUser.id),
      ]);
      setSummary({
        listings,
        purchases,
        inquiries,
        resources,
        deliveries,
        earnings: computeEarningsBreakdown(transactions),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const recentActivities = [
    ...summary.deliveries.slice(0, 3).map((d) => ({
      id: `del-${d.id}`,
      title: `Delivery (${d.platform}) — ${d.status}`,
      sub: `${d.pickup_point} -> ${d.hostel_name}`,
      time: d.updated_at || d.created_at,
      to: `/delivery/tracking/${d.id}`,
    })),
    ...summary.listings.slice(0, 3).map((l) => ({
      id: `list-${l.id}`,
      title: `Listing: ${l.title}`,
      sub: `${formatCurrency(l.price)} • ${l.status}`,
      time: l.created_at,
      to: `/marketplace/${l.id}`,
    })),
    ...summary.inquiries.slice(0, 2).map((inq) => ({
      id: `inq-${inq.id}`,
      title: `Inquiry on ${inq.product?.title || 'item'}`,
      sub: inq.message,
      time: inq.created_at,
      to: '/inquiries',
    })),
  ]
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 6);

  return (
    <AppShell
      title="Student Dashboard"
      subtitle={profile ? `${profile.college_name} • ${profile.hostel_name}` : 'Campus Overview'}
      actions={
        <Link to="/marketplace/new">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" />
            Sell Item
          </Button>
        </Link>
      }
    >
      {loading ? (
        <LoadingState message="Loading your campus dashboard..." />
      ) : (
        <div className="space-y-6">
          <ErrorBanner message={error} onRetry={loadDashboard} />

          {/* Welcome + Profile Card */}
          <div className="bg-gradient-to-r from-[#0B1F3A] via-[#132D52] to-[#1D4ED8] rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/25"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-white/15 text-white font-bold text-xl flex items-center justify-center">
                  {getInitials(profile?.full_name)}
                </div>
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Welcome back
                </p>
                <h2 className="text-xl sm:text-2xl font-bold mt-0.5">{profile?.full_name}</h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-1">
                  {profile?.course_branch} &bull; {profile?.semester} &bull; {profile?.hostel_name}
                  {profile?.room_number ? `, Room ${profile.room_number}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link to="/delivery/request">
                <Button variant="coral" size="md">
                  <PackageCheck className="w-4 h-4" />
                  Deliver My Package
                </Button>
              </Link>
              <Link to="/partner/dashboard">
                <Button variant="secondary" size="md">
                  <Truck className="w-4 h-4 text-[#2563EB]" />
                  {partnerProfile?.approval_status === 'approved'
                    ? 'Partner Dashboard'
                    : 'Become a Delivery Partner'}
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="My Listings"
              value={summary.listings.length}
              hint={`${summary.purchases.length} purchases completed`}
              icon={ClipboardList}
              accent="blue"
            />
            <StatCard
              label="My Delivery Requests"
              value={summary.deliveries.length}
              hint={`${summary.deliveries.filter((d) => !['Delivered', 'Cancelled'].includes(d.status)).length} active requests`}
              icon={PackageCheck}
              accent="coral"
            />
            <StatCard
              label="My Verified Earnings"
              value={formatCurrency(summary.earnings.totalEarnings)}
              hint={`${summary.earnings.totalDeliveries} completed deliveries`}
              icon={IndianRupee}
              accent="green"
            />
            <StatCard
              label="Notifications"
              value={unreadCount}
              hint={`${summary.resources.length} study resources uploaded`}
              icon={Bell}
              accent="navy"
            />
          </div>

          {/* Quick Access Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Campus Marketplace',
                desc: 'Browse academic gear, electronics, hostel items, and cycles.',
                to: '/marketplace',
                icon: ShoppingBag,
              },
              {
                title: 'My Listings & Purchases',
                desc: 'Edit active items, mark sold, or review your purchased gear.',
                to: '/my-listings',
                icon: ClipboardList,
              },
              {
                title: 'Campus Resources',
                desc: 'Download or contribute original notes and study guides.',
                to: '/resources',
                icon: BookOpen,
              },
              {
                title: 'Deliver My Package',
                desc: 'Request hostel delivery for Amazon, Flipkart, or local orders.',
                to: '/delivery/request',
                icon: PackageCheck,
              },
              {
                title: 'Delivery Partner Network',
                desc: partnerProfile
                  ? `Status: ${partnerProfile.approval_status} (${partnerProfile.availability_status})`
                  : 'Apply to earn ₹20+ per verified campus delivery.',
                to: '/partner/dashboard',
                icon: Truck,
              },
              {
                title: 'My Earnings',
                desc: 'Track daily, weekly, and monthly verified delivery payouts.',
                to: '/partner/earnings',
                icon: IndianRupee,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-[#2563EB]/50 hover:shadow-sm transition flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-semibold text-[#0B1F3A] group-hover:text-[#2563EB] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{card.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0 mt-1" />
                </Link>
              );
            })}
          </div>

          {/* Bottom Split: Recent Activities & Notifications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#0B1F3A]">Recent Activities</h3>
                <Link to="/delivery/tracking" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  View Deliveries
                </Link>
              </div>
              {recentActivities.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No recent activity yet. Explore the marketplace or place a delivery request!
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentActivities.map((act) => (
                    <Link
                      key={act.id}
                      to={act.to}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B1F3A] truncate">{act.title}</p>
                        <p className="text-xs text-slate-500 truncate">{act.sub}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatRelativeTime(act.time)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#0B1F3A]">Recent Notifications</h3>
                <Link to="/notifications" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  All Notifications
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  You&apos;re all caught up! Real-time updates appear here.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.slice(0, 5).map((n) => (
                    <Link
                      key={n.id}
                      to={n.link || '/notifications'}
                      className="py-3 flex items-start justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-[#0B1F3A] truncate">{n.title}</p>
                          {!n.is_read && <Badge variant="coral">New</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{n.message}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatRelativeTime(n.created_at)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Active delivery requests preview if any */}
          {summary.deliveries.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#0B1F3A]">My Recent Delivery Requests</h3>
                <Link to="/delivery/history" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Full History
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-500">
                      <th className="pb-2.5 font-semibold">Platform</th>
                      <th className="pb-2.5 font-semibold">Route</th>
                      <th className="pb-2.5 font-semibold">Fee</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.deliveries.slice(0, 4).map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 font-medium text-[#0B1F3A]">{d.platform}</td>
                        <td className="py-3 text-xs text-slate-600">
                          {d.pickup_point} &rarr; {d.hostel_name} ({d.room_number})
                        </td>
                        <td className="py-3 font-semibold">{formatCurrency(d.fee_amount)}</td>
                        <td className="py-3">
                          <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            to={`/delivery/tracking/${d.id}`}
                            className="text-xs font-semibold text-[#2563EB] hover:underline"
                          >
                            Track
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
