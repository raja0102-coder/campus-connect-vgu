import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-slate-500">
      <Loader2 className="w-8 h-8 animate-spin text-[#2563EB] mb-3" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
