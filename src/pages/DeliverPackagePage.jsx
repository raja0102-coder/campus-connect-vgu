import { Info, MapPin, PackageCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { HostelSelector } from '../components/common/HostelSelector';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { fetchCampuses } from '../services/authService';
import {
  createDeliveryRequest,
  fetchAvailablePartnerCount,
  fetchCampusDeliverySettings,
} from '../services/deliveryService';
import { PICKUP_POINTS, SHOPPING_PLATFORMS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import { inferHostelCategory } from '../utils/hostels';
import { validatePhone, validateRequired } from '../utils/validators';

export function DeliverPackagePage() {
  useDocumentTitle('Deliver My Package');
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [campuses, setCampuses] = useState([]);
  const [selectedCampusId, setSelectedCampusId] = useState(profile?.campus_id || '');

  const activeCampus =
    campuses.find((c) => c.id === selectedCampusId) || profile?.campus || null;

  const pickupOptions = activeCampus?.pickup_points?.length
    ? activeCampus.pickup_points
    : PICKUP_POINTS;

  const [form, setForm] = useState({
    platform: SHOPPING_PLATFORMS[0],
    orderReference: '',
    packageDescription: '',
    pickupPoint: pickupOptions[0],
    hostelCategory:
      profile?.hostel_category || inferHostelCategory(profile?.campus, profile?.hostel_name) || '',
    hostelName: profile?.hostel_name || '',
    buildingNumber: profile?.building_number || '',
    roomNumber: profile?.room_number || '',
    contactPhone: profile?.phone || '',
    deliveryInstructions: '',
  });
  const [feeInfo, setFeeInfo] = useState({ base_delivery_fee: 20, distance_surcharge: 0 });
  const [availablePartners, setAvailablePartners] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCampuses()
      .then((list) => {
        setCampuses(list);
        if (!selectedCampusId && list.length > 0) {
          setSelectedCampusId(list[0].id);
        }
      })
      .catch(() => {});
  }, [selectedCampusId]);

  useEffect(() => {
    const targetCampusId = selectedCampusId || profile?.campus_id;
    if (!targetCampusId) return;
    Promise.all([
      fetchCampusDeliverySettings(targetCampusId),
      fetchAvailablePartnerCount(targetCampusId),
    ])
      .then(([settings, count]) => {
        setFeeInfo(settings);
        setAvailablePartners(count);
      })
      .catch(() => {});
  }, [selectedCampusId, profile?.campus_id]);

  const handleCampusSwitch = (campusId) => {
    setSelectedCampusId(campusId);
    const nextCampus = campuses.find((c) => c.id === campusId);
    if (!nextCampus) return;
    const defaultBoys = nextCampus.boys_hostels?.[0];
    const defaultGirls = nextCampus.girls_hostels?.[0];
    setForm((prev) => ({
      ...prev,
      pickupPoint: nextCampus.pickup_points?.[0] || PICKUP_POINTS[0],
      hostelCategory: defaultBoys ? 'Boys Hostel' : defaultGirls ? 'Girls Hostel' : '',
      hostelName: defaultBoys || defaultGirls || nextCampus.hostels?.[0] || '',
    }));
  };

  const totalFee =
    Number(feeInfo?.base_delivery_fee ?? 20) + Number(feeInfo?.distance_surcharge ?? 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const checks = [
      validateRequired(form.orderReference, 'Order identification / reference'),
      validateRequired(form.packageDescription, 'Package description'),
      validateRequired(form.pickupPoint, 'Collection point'),
      validateRequired(form.hostelName, 'Hostel name'),
      validateRequired(form.buildingNumber, 'Building / Floor'),
      validateRequired(form.roomNumber, 'Room number'),
      validatePhone(form.contactPhone),
    ];
    const firstErr = checks.find(Boolean);
    if (firstErr) {
      setError(firstErr);
      return;
    }

    try {
      setSubmitting(true);
      const created = await createDeliveryRequest(form);
      toast.success(
        'Delivery Request Created',
        created.status === 'Searching for Partner'
          ? 'Eligible campus partners have been notified!'
          : 'Request placed. Partners will see it as soon as they come online.'
      );
      navigate(`/delivery/tracking/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Deliver My Package"
      subtitle="Request verified student delivery from the main gate straight to your hostel room"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  External Shopping Platform *
                </label>
                <select
                  value={form.platform}
                  onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {SHOPPING_PLATFORMS.map((pl) => (
                    <option key={pl} value={pl}>
                      {pl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Order Identification / Reference *
                </label>
                <input
                  type="text"
                  value={form.orderReference}
                  onChange={(e) => setForm((p) => ({ ...p, orderReference: e.target.value }))}
                  placeholder="e.g. AMZ-408-9214 or Last 4 digits"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Package Description *
                </label>
                <input
                  type="text"
                  value={form.packageDescription}
                  onChange={(e) => setForm((p) => ({ ...p, packageDescription: e.target.value }))}
                  placeholder="e.g. Medium cardboard box (desk organizer, ~1.5 kg, prepaid)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Main Gate / Collection Point *
                </label>
                <select
                  value={form.pickupPoint}
                  onChange={(e) => setForm((p) => ({ ...p, pickupPoint: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {pickupOptions.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Campus *
                </label>
                <select
                  value={selectedCampusId}
                  onChange={(e) => handleCampusSwitch(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {campuses.length === 0 && profile?.campus && (
                    <option value={profile.campus.id}>{profile.campus.name}</option>
                  )}
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <HostelSelector
                  campus={activeCampus}
                  hostelCategory={form.hostelCategory}
                  hostelName={form.hostelName}
                  onChange={({ hostelCategory, hostelName }) =>
                    setForm((p) => ({ ...p, hostelCategory, hostelName }))
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Building / Floor *
                </label>
                <input
                  type="text"
                  value={form.buildingNumber}
                  onChange={(e) => setForm((p) => ({ ...p, buildingNumber: e.target.value }))}
                  placeholder="e.g. Block A, 2nd Floor"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Room No. *
                </label>
                <input
                  type="text"
                  value={form.roomNumber}
                  onChange={(e) => setForm((p) => ({ ...p, roomNumber: e.target.value }))}
                  placeholder="e.g. 204"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.deliveryInstructions}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, deliveryInstructions: e.target.value }))
                  }
                  placeholder="e.g. Prepaid parcel at Main Gate parcel shelf. Call on arrival at hostel lobby."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <Button type="submit" loading={submitting} size="lg" className="w-full">
              <PackageCheck className="w-4 h-4" />
              Dispatch Campus Delivery Request ({formatCurrency(totalFee)})
            </Button>
          </form>
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                Campus Delivery Fee
              </span>
              <Badge variant={availablePartners > 0 ? 'green' : 'amber'}>
                {availablePartners} Partner{availablePartners === 1 ? '' : 's'} Online
              </Badge>
            </div>
            <p className="text-4xl font-extrabold font-display">{formatCurrency(totalFee)}</p>
            <div className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-white/10">
              <div className="flex justify-between">
                <span>Base campus fee</span>
                <span>{formatCurrency(feeInfo?.base_delivery_fee ?? 20)}</span>
              </div>
              {Number(feeInfo?.distance_surcharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Campus distance surcharge</span>
                  <span>{formatCurrency(feeInfo.distance_surcharge)}</span>
                </div>
              )}
              <p className="text-[11px] text-slate-400 pt-2">
                Configured by your Campus Admin. Fee is verified and credited to the partner only
                after you confirm package delivery.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#0B1F3A] text-sm">
              <Truck className="w-4 h-4 text-[#2563EB]" />
              Delivery Workflow
            </div>
            <ol className="space-y-2 list-decimal list-inside">
              <li>Eligible campus delivery partners receive your request.</li>
              <li>An approved student partner accepts and picks up at {form.pickupPoint}.</li>
              <li>Track live updates: Accepted &rarr; Picked Up &rarr; Out for Delivery.</li>
              <li>Confirm successful receipt inside your hostel to complete the order.</li>
            </ol>
            <p className="flex items-start gap-1.5 pt-2 text-[11px] text-slate-500">
              <Info className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
              Share gate OTPs or security passcodes directly with your assigned verified partner
              only after they accept the delivery.
            </p>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0" />
              Prepaid orders recommended for seamless gate collection.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
