import { PlusCircle, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { ProductCard } from '../components/marketplace/ProductCard';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { fetchMarketplaceProducts } from '../services/marketplaceService';
import { MARKETPLACE_CATEGORIES } from '../utils/constants';

export function MarketplacePage() {
  useDocumentTitle('Campus Marketplace');
  const { profile } = useAuth();

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  const loadProducts = useCallback(async () => {
    if (!profile?.campus_id) return;
    try {
      setLoading(true);
      setError('');
      const data = await fetchMarketplaceProducts({
        campusId: profile.campus_id,
        category,
        search: debouncedSearch,
        sortBy,
        includeSold: !availableOnly,
      });
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [profile?.campus_id, category, debouncedSearch, sortBy, availableOnly]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (!profile?.campus_id || !isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`products-${profile.campus_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
          filter: `campus_id=eq.${profile.campus_id}`,
        },
        () => {
          loadProducts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.campus_id, loadProducts]);

  const categories = ['All', ...Object.keys(MARKETPLACE_CATEGORIES)];

  return (
    <AppShell
      title="Campus Marketplace"
      subtitle={`Verified student listings at ${profile?.college_name || 'your campus'}`}
      actions={
        <Link to="/marketplace/new">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" />
            Sell Item
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search textbooks, keyboards, mattresses, cycles, or hostel..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent focus:outline-none font-semibold text-[#0B1F3A]"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded text-[#2563EB] focus:ring-[#2563EB]"
                />
                Available only
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <ErrorBanner message={error} onRetry={loadProducts} />

        {loading ? (
          <LoadingState message="Loading campus listings..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No marketplace listings found"
            description="Try adjusting your category filter or search query, or be the first student to list an item."
            action={
              <Link to="/marketplace/new">
                <Button>Create Product Listing</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
