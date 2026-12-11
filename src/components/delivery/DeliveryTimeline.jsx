import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

const STEPS = [
  { key: 'Pending', label: 'Request Placed', icon: Clock },
  { key: 'Searching for Partner', label: 'Finding Partner', icon: Search },
  { key: 'Accepted', label: 'Partner Assigned', icon: CheckCircle2 },
  { key: 'Picked Up', label: 'Picked Up at Gate', icon: Package },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'Delivered', label: 'Delivered & Verified', icon: CheckCircle2 },
];

export function DeliveryTimeline({ request }) {
  if (!request) return null;

  if (request.status === 'Cancelled') {
    return (
      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
        <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-rose-900">Delivery Request Cancelled</p>
          <p className="text-xs text-rose-700 mt-0.5">
            {request.cancellation_reason || 'This request was cancelled before completion.'}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.key === request.status);

  const timeForStep = (key) => {
    switch (key) {
      case 'Pending':
        return request.created_at;
      case 'Accepted':
        return request.accepted_at;
      case 'Picked Up':
        return request.picked_up_at;
      case 'Out for Delivery':
        return request.out_for_delivery_at;
      case 'Delivered':
        return request.delivered_at;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const completed = idx <= currentIndex;
        const isCurrent = idx === currentIndex;
        const ts = timeForStep(step.key);

        return (
          <div key={step.key} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                  completed
                    ? isCurrent
                      ? 'bg-[#2563EB] text-white border-[#2563EB] ring-4 ring-blue-100'
                      : 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-400 border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`w-0.5 h-6 my-0.5 ${
                    idx < currentIndex ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
            <div className="pt-1 flex-1 flex items-center justify-between gap-2">
              <p
                className={`text-sm font-medium ${
                  completed ? 'text-[#0B1F3A]' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
              {ts && <span className="text-[11px] text-slate-500">{formatDateTime(ts)}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
