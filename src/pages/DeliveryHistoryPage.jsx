import { History } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  fetchMyDeliveryRequests,
  fetchPartnerAssignedDeliveries,
} from '../services/deliveryService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export function DeliveryHistoryPage() {
  useDocumentTitle('Delivery History');
  const { authUser, partnerProfile } = useAuth();

  const [tab, setTab] = useState('requested');
  const [requested, setRequested] = useState([]);
  const [fulfilled, setFulfilled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const [myReq, myFul] = await Promise.all([
        fetchMyDeliveryRequests(authUser.id),
        partnerProfile ? fetchPartnerAssignedDeliveries(authUser.id) : Promise.resolve([]),
      ]);
      setRequested(myReq);
      setFulfilled(myFul);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser, partnerProfile]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const rows = tab === 'requested' ? requested : fulfilled;

  return (
    <AppShell
      title="Delivery History"
      subtitle="Complete log of your campus package requests and fulfilled deliveries"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab('requested')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'requested'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            My Package Requests ({requested.length})
          </button>
          {partnerProfile && (
            <button
              type="button"
              onClick={() => setTab('fulfilled')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                tab === 'fulfilled'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              Partner Deliveries ({fulfilled.length})
            </button>
          )}
        </div>

        <ErrorBanner message={error} onRetry={loadHistory} />

        {loading ? (
          <LoadingState message="Loading delivery history..." />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={History}
            title="No delivery history found"
            description="Completed, active, and cancelled campus deliveries will appear here."
            action={
              <Link to="/delivery/request">
                <Button>Request a Delivery</Button>
              </Link>
            }
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Platform &amp; Ref</th>
                    <th className="px-5 py-3.5 font-semibold">Route</th>
                    <th className="px-5 py-3.5 font-semibold">Fee</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Created</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0B1F3A]">{row.platform}</p>
                        <p className="text-xs text-slate-500 font-mono">{row.order_reference}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {row.pickup_point} &rarr; {row.hostel_name}, {row.building_number} #
                        {row.room_number}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#0B1F3A]">
                        {formatCurrency(row.fee_amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={statusToBadgeVariant(row.status)}>{row.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDateTime(row.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {tab === 'requested' ? (
                          <Link
                            to={`/delivery/tracking/${row.id}`}
                            className="text-xs font-semibold text-[#2563EB] hover:underline"
                          >
                            Track
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-500">
                            {row.student_confirmed ? 'Verified' : 'In Progress'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
