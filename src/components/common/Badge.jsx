const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-[#0B1F3A] text-white border-[#0B1F3A]',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  coral: 'bg-[#FFF4F1] text-[#EA580C] border-orange-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function statusToBadgeVariant(status) {
  switch (status) {
    case 'verified':
    case 'approved':
    case 'available':
    case 'active':
    case 'Delivered':
    case 'resolved':
    case 'accepted':
      return 'green';
    case 'Searching for Partner':
    case 'Accepted':
    case 'Picked Up':
    case 'Out for Delivery':
    case 'replied':
    case 'under_review':
      return 'blue';
    case 'Pending':
    case 'pending':
    case 'busy':
    case 'reserved':
    case 'open':
      return 'amber';
    case 'sold':
      return 'coral';
    case 'Cancelled':
    case 'rejected':
    case 'suspended':
    case 'removed':
    case 'declined':
    case 'offline':
      return 'red';
    default:
      return 'neutral';
  }
}
