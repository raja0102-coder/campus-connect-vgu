import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const STYLES = {
  success: {
    wrap: 'bg-white border-emerald-200 text-slate-800',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
  },
  error: {
    wrap: 'bg-white border-rose-200 text-slate-800',
    icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
  },
  warning: {
    wrap: 'bg-white border-amber-200 text-slate-800',
    icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
  },
  info: {
    wrap: 'bg-white border-blue-200 text-slate-800',
    icon: <Info className="w-5 h-5 text-[#2563EB] shrink-0" />,
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const style = STYLES[t.type] || STYLES.info;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-lg ${style.wrap}`}
          >
            {style.icon}
            <div className="flex-1 min-w-0">
              {t.title && <p className="text-sm font-semibold text-[#0B1F3A]">{t.title}</p>}
              {t.message && <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
