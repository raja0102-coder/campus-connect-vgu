import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', dark = false, showTagline = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-[#0B1F3A] via-[#1D4ED8] to-[#2563EB] p-1.5 shadow-sm ring-1 ring-white/15 flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
          <path
            d="M16 3L4 9.2L16 15.4L28 9.2L16 3Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          <path
            d="M7 13.5V21.2C7 23.6 11 26.5 16 26.5C21 26.5 25 23.6 25 21.2V13.5L16 18.1L7 13.5Z"
            fill="#FFFFFF"
            fillOpacity="0.82"
          />
          <circle cx="24.5" cy="22.5" r="4.5" fill="#FF6B4A" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${
            size === 'lg' ? 'text-xl' : 'text-lg'
          } ${dark ? 'text-white' : 'text-[#0B1F3A]'}`}
        >
          Campus<span className="text-[#2563EB]">Connect</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium mt-0.5 ${
              dark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            By Students, For Students.
          </span>
        )}
      </div>
    </Link>
  );
}
