import { MapPin, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';
import { Badge, statusToBadgeVariant } from '../common/Badge';

export function ProductCard({ product }) {
  const coverImage = product.images?.[0];
  const discountPct =
    product.original_price && Number(product.original_price) > Number(product.price)
      ? Math.round(
          ((Number(product.original_price) - Number(product.price)) /
            Number(product.original_price)) *
            100
        )
      : null;

  return (
    <Link
      to={`/marketplace/${product.id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {coverImage ? (
          <img
            src={coverImage}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
            No image uploaded
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="navy">{product.category}</Badge>
          {product.status !== 'available' && (
            <Badge variant={statusToBadgeVariant(product.status)} className="uppercase">
              {product.status}
            </Badge>
          )}
        </div>
        {discountPct && product.status === 'available' && (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6B4A] text-white shadow-xs">
            {discountPct}% OFF
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1">
            <span className="inline-flex items-center gap-1 font-medium text-[#2563EB]">
              <Tag className="w-3 h-3" />
              {product.subcategory}
            </span>
            <span>{formatRelativeTime(product.created_at)}</span>
          </div>
          <h3 className="font-semibold text-[#0B1F3A] text-sm sm:text-base line-clamp-1 group-hover:text-[#2563EB] transition-colors">
            {product.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{product.description}</p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#0B1F3A] font-display">
                {formatCurrency(product.price)}
              </span>
              {product.original_price && Number(product.original_price) > Number(product.price) && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(product.original_price)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-400" />
              {product.hostel_location}
            </p>
          </div>
          <Badge variant="neutral">{product.condition}</Badge>
        </div>
      </div>
    </Link>
  );
}
