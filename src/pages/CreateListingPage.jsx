import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  createProductListing,
  fetchProductById,
  updateProductListing,
} from '../services/marketplaceService';
import { MARKETPLACE_CATEGORIES, PRODUCT_CONDITIONS } from '../utils/constants';
import {
  validateImageFiles,
  validatePositiveNumber,
  validateRequired,
} from '../utils/validators';

export function CreateListingPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'Edit Product Listing' : 'Create Product Listing');

  const { authUser, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const categoryKeys = Object.keys(MARKETPLACE_CATEGORIES);

  const [form, setForm] = useState({
    title: '',
    category: categoryKeys[0],
    subcategory: MARKETPLACE_CATEGORIES[categoryKeys[0]][0],
    condition: PRODUCT_CONDITIONS[1],
    price: '',
    originalPrice: '',
    hostelLocation: profile?.hostel_name || '',
    description: '',
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    fetchProductById(id)
      .then((item) => {
        if (item.seller_id !== authUser?.id) {
          setError('You are not authorized to edit this listing.');
          return;
        }
        setForm({
          title: item.title,
          category: item.category,
          subcategory: item.subcategory,
          condition: item.condition,
          price: String(item.price),
          originalPrice: item.original_price ? String(item.original_price) : '',
          hostelLocation: item.hostel_location,
          description: item.description,
        });
        setExistingImages(item.images || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, authUser?.id]);

  const handleCategoryChange = (cat) => {
    const subs = MARKETPLACE_CATEGORIES[cat] || [];
    setForm((prev) => ({
      ...prev,
      category: cat,
      subcategory: subs[0] || '',
    }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const totalCount = existingImages.length + newFiles.length + selected.length;
    if (totalCount > 5) {
      setError('You can attach up to 5 images per listing.');
      return;
    }
    const err = validateImageFiles(selected, 5);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setNewFiles((prev) => [...prev, ...selected]);
    setNewPreviews((prev) => [...prev, ...selected.map((f) => URL.createObjectURL(f))]);
  };

  const removeNewFile = (idx) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (idx) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const checks = [
      validateRequired(form.title, 'Product name'),
      validateRequired(form.description, 'Product description'),
      validatePositiveNumber(form.price, 'Price', false),
      validateRequired(form.hostelLocation, 'Hostel / Location'),
    ];
    if (form.originalPrice) {
      checks.push(validatePositiveNumber(form.originalPrice, 'Original price', false));
    }
    const firstErr = checks.find(Boolean);
    if (firstErr) {
      setError(firstErr);
      return;
    }

    if (existingImages.length + newFiles.length === 0) {
      setError('Upload at least one product image.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEdit) {
        const updated = await updateProductListing(
          id,
          authUser.id,
          { ...form, images: existingImages },
          newFiles
        );
        toast.success('Listing Updated', 'Your product details have been saved.');
        navigate(`/marketplace/${updated.id}`);
      } else {
        const created = await createProductListing({
          userId: authUser.id,
          campusId: profile.campus_id,
          ...form,
          imageFiles: newFiles,
        });
        toast.success('Listing Published', 'Students on your campus can now browse your item.');
        navigate(`/marketplace/${created.id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const subcategories = MARKETPLACE_CATEGORIES[form.category] || [];

  return (
    <AppShell
      title={isEdit ? 'Edit Product Listing' : 'Create Product Listing'}
      subtitle="List academic tools, electronics, hostel essentials, or lifestyle items"
    >
      {loading ? (
        <LoadingState message="Loading listing..." />
      ) : (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-6 mt-2">
            {/* Multi-image uploader */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Product Images (1 to 5 photos) *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {existingImages.map((url, idx) => (
                  <div
                    key={url}
                    className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-rose-600 text-white shadow cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {newPreviews.map((url, idx) => (
                  <div
                    key={url}
                    className="relative aspect-square rounded-xl overflow-hidden border border-blue-200 bg-slate-50"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewFile(idx)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-rose-600 text-white shadow cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {existingImages.length + newFiles.length < 5 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-[#2563EB] flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#2563EB] cursor-pointer transition bg-slate-50">
                    <ImagePlus className="w-6 h-6" />
                    <span className="text-[11px] font-medium">Add Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Casio fx-991EX Scientific Calculator"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {categoryKeys.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Item Type *
                </label>
                <select
                  value={form.subcategory}
                  onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="e.g. 600"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Original Price (₹, Optional)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.originalPrice}
                  onChange={(e) => setForm((p) => ({ ...p, originalPrice: e.target.value }))}
                  placeholder="e.g. 1295"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Condition *
                </label>
                <select
                  value={form.condition}
                  onChange={(e) => setForm((p) => ({ ...p, condition: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {PRODUCT_CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hostel / Pickup Location *
                </label>
                <input
                  type="text"
                  value={form.hostelLocation}
                  onChange={(e) => setForm((p) => ({ ...p, hostelLocation: e.target.value }))}
                  placeholder="e.g. Yamuna Hostel, Block B"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Share age, condition details, included accessories, and preferred pickup timings..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting} size="lg">
                {isEdit ? 'Save Changes' : 'Publish Listing'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
