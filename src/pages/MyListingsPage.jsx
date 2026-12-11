import { CheckCircle2, ClipboardList, Edit3, PlusCircle, ShoppingBag, Trash2 } from 'lucide-react';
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
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  deleteProductListing,
  fetchMyListings,
  fetchMyPurchases,
  markProductAsSold,
} from '../services/marketplaceService';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

export function MyListingsPage() {
  useDocumentTitle('My Listings & Purchases');
  const { authUser } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoading(true);
      setError('');
      const [myList, myPurch] = await Promise.all([
        fetchMyListings(authUser.id),
        fetchMyPurchases(authUser.id),
      ]);
      setListings(myList);
      setPurchases(myPurch);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkSold = async (id) => {
    try {
      await markProductAsSold(id);
      toast.success('Listing Marked Sold', 'Buyers with inquiries have been notified.');
      loadData();
    } catch (err) {
      toast.error('Failed to mark sold', err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await deleteProductListing(id, authUser.id);
      toast.success('Listing Deleted', 'Item removed from marketplace.');
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      toast.error('Failed to delete listing', err.message);
    }
  };

  return (
    <AppShell
      title="My Listings & Purchases"
      subtitle="Manage your marketplace listings and review completed student purchases"
      actions={
        <Link to="/marketplace/new">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" />
            New Listing
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab('listings')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              tab === 'listings'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            My Listings ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('purchases')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              tab === 'purchases'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            My Purchases ({purchases.length})
          </button>
        </div>

        <ErrorBanner message={error} onRetry={loadData} />

        {loading ? (
          <LoadingState message="Loading your marketplace records..." />
        ) : tab === 'listings' ? (
          listings.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="You haven't listed any items yet"
              description="Sell textbooks, electronics, or hostel supplies to verified peers on your campus."
              action={
                <Link to="/marketplace/new">
                  <Button>Create First Listing</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 flex gap-4 items-start"
                >
                  <Link
                    to={`/marketplace/${item.id}`}
                    className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0"
                  >
                    {item.images?.[0] && (
                      <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                    )}
                  </Link>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/marketplace/${item.id}`}
                        className="font-semibold text-[#0B1F3A] hover:text-[#2563EB] truncate"
                      >
                        {item.title}
                      </Link>
                      <Badge variant={statusToBadgeVariant(item.status)} className="uppercase">
                        {item.status}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-[#0B1F3A]">{formatCurrency(item.price)}</p>
                    <p className="text-xs text-slate-500">
                      {item.category} &bull; {formatRelativeTime(item.created_at)}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link to={`/marketplace/${item.id}/edit`}>
                        <Button variant="secondary" size="sm">
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                      </Link>
                      {item.status === 'available' && (
                        <Button
                          variant="coral"
                          size="sm"
                          onClick={() => handleMarkSold(item.id)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Sold
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : purchases.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No completed purchases yet"
            description="When a seller marks a listing sold to you from an accepted inquiry, it appears here."
            action={
              <Link to="/marketplace">
                <Button>Browse Marketplace</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {purchases.map((item) => (
              <Link
                key={item.id}
                to={`/marketplace/${item.id}`}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex gap-4 items-center hover:border-slate-300 transition"
              >
                <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                  {item.images?.[0] && (
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#0B1F3A] truncate">{item.title}</p>
                  <p className="text-sm font-bold text-emerald-700 mt-0.5">
                    {formatCurrency(item.price)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Seller: {item.seller?.full_name || 'Student'} &bull; {item.hostel_location}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
