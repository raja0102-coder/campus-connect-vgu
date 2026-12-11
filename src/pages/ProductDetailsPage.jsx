import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Flag,
  GraduationCap,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { Modal } from '../components/common/Modal';
import { AppShell } from '../components/layout/AppShell';
import { ReportModal } from '../components/marketplace/ReportModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  deleteProductListing,
  fetchProductById,
  markProductAsSold,
  sendProductInquiry,
} from '../services/marketplaceService';
import { formatCurrency, formatDateTime, getInitials } from '../utils/formatters';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authUser } = useAuth();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useDocumentTitle(product?.title || 'Product Details');

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchProductById(id);
      setProduct(data);
      setSelectedImg(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!id || !isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`product-detail-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'products',
          filter: `id=eq.${id}`,
        },
        () => {
          loadProduct();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, loadProduct]);

  const isOwner = product?.seller_id === authUser?.id;

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryMsg.trim()) {
      toast.warning('Message required', 'Write a brief note for the seller.');
      return;
    }

    try {
      setSendingInquiry(true);
      await sendProductInquiry({
        productId: product.id,
        buyerId: authUser.id,
        sellerId: product.seller_id,
        message: inquiryMsg,
        offerPrice: offerPrice || null,
      });
      toast.success('Inquiry Sent', 'The seller has been notified in real time.');
      setInquiryMsg('');
      setOfferPrice('');
      setInquiryOpen(false);
    } catch (err) {
      toast.error('Failed to send inquiry', err.message);
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleMarkSold = async () => {
    try {
      setActionLoading(true);
      const updated = await markProductAsSold(product.id);
      setProduct((prev) => ({ ...prev, status: updated.status }));
      toast.success('Marked as Sold', 'Interested buyers have been notified.');
    } catch (err) {
      toast.error('Unable to mark sold', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this product listing permanently?')) return;
    try {
      setActionLoading(true);
      await deleteProductListing(product.id, authUser.id);
      toast.success('Listing Deleted', 'Your listing has been removed from Campus Marketplace.');
      navigate('/my-listings');
    } catch (err) {
      toast.error('Delete failed', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AppShell
      title="Product Details"
      subtitle={product ? `${product.category} • ${product.subcategory}` : 'Marketplace Item'}
      actions={
        <Link to="/marketplace">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </Button>
        </Link>
      }
    >
      {loading ? (
        <LoadingState message="Loading product details..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadProduct} />
      ) : product ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left: Images */}
          <div className="lg:col-span-7 space-y-3">
            <div className="aspect-[4/3] rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden">
              {product.images?.[selectedImg] ? (
                <img
                  src={product.images[selectedImg]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  No images provided
                </div>
              )}
            </div>

            {product.images?.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedImg(i)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      i === selectedImg ? 'border-[#2563EB]' : 'border-transparent opacity-75'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
              <h3 className="font-bold text-[#0B1F3A]">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
              <p className="text-xs text-slate-400 pt-2">
                Listed on {formatDateTime(product.created_at)}
              </p>
            </div>
          </div>

          {/* Right: Price, Actions & Seller Profile */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">{product.category}</Badge>
                <Badge variant="blue">{product.subcategory}</Badge>
                <Badge variant={statusToBadgeVariant(product.status)} className="uppercase">
                  {product.status}
                </Badge>
              </div>

              <h1 className="text-2xl font-bold text-[#0B1F3A]">{product.title}</h1>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[#0B1F3A] font-display">
                  {formatCurrency(product.price)}
                </span>
                {product.original_price && Number(product.original_price) > Number(product.price) && (
                  <span className="text-base text-slate-400 line-through">
                    {formatCurrency(product.original_price)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-500">Condition</p>
                  <p className="font-semibold text-[#0B1F3A] mt-0.5">{product.condition}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-500">Pickup Hostel / Location</p>
                  <p className="font-semibold text-[#0B1F3A] mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B4A]" />
                    {product.hostel_location}
                  </p>
                </div>
              </div>

              {isOwner ? (
                <div className="pt-2 space-y-2.5">
                  {product.status === 'available' && (
                    <Button
                      className="w-full"
                      variant="coral"
                      loading={actionLoading}
                      onClick={handleMarkSold}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark Listing as Sold
                    </Button>
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to={`/marketplace/${product.id}/edit`}>
                      <Button variant="secondary" className="w-full">
                        <Edit3 className="w-4 h-4" />
                        Edit Listing
                      </Button>
                    </Link>
                    <Button variant="danger" loading={actionLoading} onClick={handleDelete}>
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 space-y-2.5">
                  <Button
                    className="w-full"
                    size="lg"
                    disabled={product.status !== 'available'}
                    onClick={() => setInquiryOpen(true)}
                  >
                    <MessageSquare className="w-4 h-4" />
                    {product.status === 'available'
                      ? 'Send Purchase Inquiry'
                      : `Item ${product.status}`}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report inappropriate listing
                  </button>
                </div>
              )}
            </div>

            {/* Seller Profile Card */}
            {product.seller && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#0B1F3A] text-sm">Seller Profile</h3>
                  <Badge variant="green">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Student
                  </Badge>
                </div>

                <div className="flex items-center gap-3.5">
                  {product.seller.avatar_url ? (
                    <img
                      src={product.seller.avatar_url}
                      alt={product.seller.full_name}
                      className="w-12 h-12 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[#0B1F3A] text-white font-bold flex items-center justify-center">
                      {getInitials(product.seller.full_name)}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-[#0B1F3A]">{product.seller.full_name}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {product.seller.course_branch} &bull; {product.seller.semester}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {product.seller.hostel_name}
                    {product.seller.building_number ? `, ${product.seller.building_number}` : ''}
                  </p>
                  {product.seller.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      Contact: {product.seller.phone}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Purchase Inquiry Modal */}
      <Modal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title="Send Purchase Inquiry"
        subtitle={product ? `To ${product.seller?.full_name} for "${product.title}"` : undefined}
      >
        <form onSubmit={handleSendInquiry} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Offer Price in ₹ (Optional)
            </label>
            <input
              type="number"
              min="0"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
              placeholder={`Listed at ₹${product?.price || ''}`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Message to Seller *
            </label>
            <textarea
              rows={4}
              value={inquiryMsg}
              onChange={(e) => setInquiryMsg(e.target.value)}
              placeholder="Hi! Is this still available? I can inspect and pick it up from your hostel today evening."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              required
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setInquiryOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={sendingInquiry}>
              Send Inquiry
            </Button>
          </div>
        </form>
      </Modal>

      {product && (
        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="listing"
          targetId={product.id}
          targetLabel={product.title}
        />
      )}
    </AppShell>
  );
}
