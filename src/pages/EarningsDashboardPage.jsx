import { Calendar, CheckCircle2, IndianRupee, ShieldCheck, TrendingUp, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { StatCard } from '../components/common/StatCard';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  computeEarningsBreakdown,
  fetchCampusDeliverySettings,
  fetchPartnerTransactions,
} from '../services/deliveryService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export function EarningsDashboardPage() {
  useDocumentTitle('Earnings Dashboard');
  const { authUser, profile, partnerProfile } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [baseFee, setBaseFee] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEarnings = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const [txs, settings] = await Promise.all([
        fetchPartnerTransactions(authUser.id),
        profile?.campus_id ? fetchCampusDeliverySettings(profile.campus_id) : Promise.resolve(null),
      ]);
      setTransactions(txs);
      if (settings) {
        setBaseFee(Number(settings.base_delivery_fee || 20) + Number(settings.distance_surcharge || 0));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser, profile?.campus_id]);

  useEffect(() => {
    loadEarnings();
  }, [loadEarnings]);

  const stats = computeEarningsBreakdown(transactions);

  return (
    <AppShell
      title="Earnings Dashboard"
      subtitle="Verified payouts recorded after student delivery confirmation"
      actions={
        <Link to="/partner/dashboard">
          <Button size="sm">
            <Truck className="w-4 h-4" />
            Partner Dispatch
          </Button>
        </Link>
      }
    >
      <ErrorBanner message={error} onRetry={loadEarnings} />

      {loading ? (
        <LoadingState message="Calculating verified earnings..." />
      ) : (
        <div className="space-y-6">
          {/* Verification policy banner */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-xs sm:text-sm text-emerald-950">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Verified Earnings Ledger</p>
              <p className="text-emerald-900 mt-0.5">
                Earnings are credited only after a delivery is marked Delivered and confirmed by
                the receiving student. Current campus delivery fee:{' '}
                <span className="font-bold">{formatCurrency(baseFee)}</span> per delivery.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              label="Total Deliveries"
              value={stats.totalDeliveries}
              hint="Completed & verified"
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              label="Daily Earnings"
              value={formatCurrency(stats.dailyEarnings)}
              hint="Today"
              icon={IndianRupee}
              accent="blue"
            />
            <StatCard
              label="Weekly Earnings"
              value={formatCurrency(stats.weeklyEarnings)}
              hint="Last 7 days"
              icon={TrendingUp}
              accent="coral"
            />
            <StatCard
              label="Monthly Earnings"
              value={formatCurrency(stats.monthlyEarnings)}
              hint="This month"
              icon={Calendar}
              accent="navy"
            />
            <StatCard
              label="Total Earnings"
              value={formatCurrency(stats.totalEarnings)}
              hint={partnerProfile ? `Status: ${partnerProfile.approval_status}` : 'Not applied'}
              icon={IndianRupee}
              accent="green"
            />
          </div>

          {/* Illustrative earning tiers */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <h3 className="font-bold text-[#0B1F3A] text-sm mb-3">
              Campus Earning Milestones (At {formatCurrency(baseFee)} / verified delivery)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {[1, 5, 20].map((count) => (
                <div
                  key={count}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <span className="text-slate-600">
                    {count} {count === 1 ? 'delivery' : 'deliveries'}
                  </span>
                  <span className="font-bold text-[#0B1F3A]">{formatCurrency(count * baseFee)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Completed Orders Ledger */}
          {transactions.length === 0 ? (
            <EmptyState
              icon={IndianRupee}
              title="No verified delivery payouts yet"
              description={
                partnerProfile?.approval_status === 'approved'
                  ? 'Accept a campus delivery request and ask the student to confirm receipt to record your first payout.'
                  : 'Apply to become an approved Campus Delivery Partner to start earning.'
              }
              action={
                <Link to="/partner/dashboard">
                  <Button>Go to Partner Dashboard</Button>
                </Link>
              }
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-[#0B1F3A]">Completed &amp; Verified Orders</h3>
                <Badge variant="green">{transactions.length} Verified</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Route</th>
                      <th className="px-5 py-3 font-semibold">Gross Fee</th>
                      <th className="px-5 py-3 font-semibold">Verified Payout</th>
                      <th className="px-5 py-3 font-semibold">Verified At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-5 py-3.5 font-medium text-[#0B1F3A]">
                          {tx.delivery?.platform || 'Campus Delivery'}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {tx.delivery?.pickup_point} &rarr; {tx.delivery?.hostel_name} #
                          {tx.delivery?.room_number}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {formatCurrency(tx.gross_fee)}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-emerald-700">
                          {formatCurrency(tx.partner_payout)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {formatDateTime(tx.verified_at)}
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
