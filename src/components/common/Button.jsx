import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm border border-transparent focus:ring-blue-500',
  navy:
    'bg-[#0B1F3A] hover:bg-[#132D52] text-white shadow-sm border border-transparent focus:ring-[#0B1F3A]',
  coral:
    'bg-[#FF6B4A] hover:bg-[#EA580C] text-white shadow-sm border border-transparent focus:ring-[#FF6B4A]',
  secondary:
    'bg-white hover:bg-slate-50 text-[#0B1F3A] border border-slate-200 shadow-xs focus:ring-slate-300',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-700 border border-transparent focus:ring-slate-300',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white shadow-sm border border-transparent focus:ring-rose-500',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-base rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
