import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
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
  fetchUserInquiries,
  markProductAsSold,
  updateInquiryResponse,
} from '../services/marketplaceService';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

export function ProductInquiriesPage() {
  useDocumentTitle('Product Inquiries');
  const { authUser } = useAuth();
  const { toast } = useToast();

  const [inquiries, setInquiries] = useState([]);
  const [replyMap, setReplyMap] = useState({});
  const [tab, setTab] = useState('incoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInquiries = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const rows = await fetchUserInquiries(authUser.id);
      setInquiries(rows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  useEffect(() => {
    if (!authUser || !isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`inquiries-${authUser.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'product_inquiries',
        },
        (payload) => {
          const rec = payload.new || payload.old;
          if (rec && (rec.buyer_id === authUser.id || rec.seller_id === authUser.id)) {
            loadInquiries();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authUser, loadInquiries]);

  const incoming = inquiries.filter((i) => i.seller_id === authUser?.id);
  const outgoing = inquiries.filter((i) => i.buyer_id === authUser?.id);
  const activeList = tab === 'incoming' ? incoming : outgoing;

  const handleReply = async (inq, nextStatus = 'replied') => {
    try {
      await updateInquiryResponse(inq.id, {
        sellerReply: replyMap[inq.id] ?? inq.seller_reply ?? '',
        status: nextStatus,
      });
      toast.success('Inquiry Updated', `Marked inquiry as ${nextStatus}.`);
      loadInquiries();
    } catch (err) {
      toast.error('Failed to update inquiry', err.message);
    }
  };

  const handleCompleteSaleToBuyer = async (inq) => {
    try {
      await updateInquiryResponse(inq.id, {
        sellerReply: replyMap[inq.id] || 'Sale confirmed! Marked as sold to you.',
        status: 'accepted',
      });
      await markProductAsSold(inq.product_id, inq.buyer_id);
      toast.success('Sale Completed', `Product marked sold to ${inq.buyer?.full_name}.`);
      loadInquiries();
    } catch (err) {
      toast.error('Could not complete sale', err.message);
    }
  };

  return (
    <AppShell
      title="Product Inquiries"
      subtitle="Communicate with campus buyers and sellers about active listings"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab('incoming')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              tab === 'incoming'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Received Inquiries ({incoming.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('outgoing')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              tab === 'outgoing'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Sent Inquiries ({outgoing.length})
          </button>
        </div>

        <ErrorBanner message={error} onRetry={loadInquiries} />

        {loading ? (
          <LoadingState message="Loading product inquiries..." />
        ) : activeList.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={tab === 'incoming' ? 'No buyer inquiries yet' : 'No sent inquiries yet'}
            description="Browse Campus Marketplace to contact sellers or manage inquiries on your own listings."
            action={
              <Link to="/marketplace">
                <Button>Explore Marketplace</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {activeList.map((inq) => {
              const peer = tab === 'incoming' ? inq.buyer : inq.seller;
              return (
                <div
                  key={inq.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/marketplace/${inq.product_id}`}
                          className="font-bold text-[#0B1F3A] hover:text-[#2563EB]"
                        >
                          {inq.product?.title || 'Marketplace Item'}
                        </Link>
                        <Badge variant={statusToBadgeVariant(inq.status)}>{inq.status}</Badge>
                        {inq.product?.status === 'sold' && <Badge variant="coral">SOLD</Badge>}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {tab === 'incoming' ? 'Buyer' : 'Seller'}:{' '}
                        <span className="font-medium text-slate-700">{peer?.full_name}</span> (
                        {peer?.hostel_name}) &bull; {peer?.phone || peer?.email} &bull;{' '}
                        {formatRelativeTime(inq.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Listed Price</p>
                      <p className="font-bold text-[#0B1F3A]">
                        {formatCurrency(inq.product?.price)}
                      </p>
                      {inq.offer_price && (
                        <p className="text-xs font-semibold text-[#FF6B4A]">
                          Offer: {formatCurrency(inq.offer_price)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700">
                    <p className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
                      Buyer Message
                    </p>
                    {inq.message}
                  </div>

                  {inq.seller_reply && (
                    <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-950">
                      <p className="text-[11px] font-semibold uppercase text-[#2563EB] mb-1">
                        Seller Reply
                      </p>
                      {inq.seller_reply}
                    </div>
                  )}

                  {tab === 'incoming' && inq.product?.status === 'available' && (
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <input
                        type="text"
                        value={replyMap[inq.id] ?? inq.seller_reply ?? ''}
                        onChange={(e) =>
                          setReplyMap((prev) => ({ ...prev, [inq.id]: e.target.value }))
                        }
                        placeholder="Write a reply (e.g., Meet at hostel lobby at 6 PM)..."
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="secondary" onClick={() => handleReply(inq, 'replied')}>
                          <Send className="w-3.5 h-3.5" />
                          Reply
                        </Button>
                        <Button size="sm" variant="coral" onClick={() => handleCompleteSaleToBuyer(inq)}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sell to Buyer
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
