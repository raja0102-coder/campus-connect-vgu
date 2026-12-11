import { ImagePlus, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { HostelSelector } from '../components/common/HostelSelector';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { updateStudentProfile } from '../services/authService';
import { SEMESTERS } from '../utils/constants';
import { getInitials } from '../utils/formatters';
import { inferHostelCategory } from '../utils/hostels';
import { validatePhone, validateRequired } from '../utils/validators';

export function StudentProfilePage() {
  useDocumentTitle('Student Profile');
  const { authUser, profile, refreshProfile } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    course_branch: profile?.course_branch || '',
    semester: profile?.semester || SEMESTERS[0],
    hostel_category:
      profile?.hostel_category || inferHostelCategory(profile?.campus, profile?.hostel_name) || '',
    hostel_name: profile?.hostel_name || '',
    building_number: profile?.building_number || '',
    room_number: profile?.room_number || '',
    phone: profile?.phone || '',
    bio: profile?.bio || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar_url || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Select a valid image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Profile photo must be 4 MB or smaller.');
      return;
    }
    setError('');
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const checks = [
      validateRequired(form.full_name, 'Full name'),
      validateRequired(form.course_branch, 'Course & branch'),
      validateRequired(form.hostel_name, 'Hostel name'),
      form.phone ? validatePhone(form.phone) : null,
    ];
    const firstErr = checks.find(Boolean);
    if (firstErr) {
      setError(firstErr);
      return;
    }

    try {
      setSaving(true);
      await updateStudentProfile(authUser.id, form, avatarFile);
      await refreshProfile();
      toast.success('Profile Updated', 'Your student details have been saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Student Profile"
      subtitle="Keep your academic and hostel information accurate for campus trust and delivery"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="relative cursor-pointer group">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={profile?.full_name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#0B1F3A] text-white font-bold text-xl flex items-center justify-center">
                  {getInitials(profile?.full_name)}
                </div>
              )}
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow">
                <ImagePlus className="w-3.5 h-3.5" />
              </span>
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">{profile?.full_name}</h2>
              <p className="text-xs text-slate-500">{profile?.email}</p>
              <p className="text-xs font-medium text-[#2563EB] mt-0.5">{profile?.college_name}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant={statusToBadgeVariant(profile?.verification_status)}>
              <ShieldCheck className="w-3.5 h-3.5" />
              Campus: {profile?.verification_status}
            </Badge>
            <Badge variant={profile?.email_verified ? 'green' : 'amber'}>
              Email: {profile?.email_verified ? 'Verified' : 'Pending'}
            </Badge>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Course &amp; Branch *
                </label>
                <input
                  type="text"
                  value={form.course_branch}
                  onChange={(e) => setForm((p) => ({ ...p, course_branch: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Semester *
                </label>
                <select
                  value={form.semester}
                  onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <HostelSelector
                  campus={profile?.campus}
                  hostelCategory={form.hostel_category}
                  hostelName={form.hostel_name}
                  onChange={({ hostelCategory, hostelName }) =>
                    setForm((p) => ({
                      ...p,
                      hostel_category: hostelCategory,
                      hostel_name: hostelName,
                    }))
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Building / Floor
                </label>
                <input
                  type="text"
                  value={form.building_number}
                  onChange={(e) => setForm((p) => ({ ...p, building_number: e.target.value }))}
                  placeholder="e.g. Block A, 2nd Floor"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Room No.
                </label>
                <input
                  type="text"
                  value={form.room_number}
                  onChange={(e) => setForm((p) => ({ ...p, room_number: e.target.value }))}
                  placeholder="e.g. 204"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Campus Bio (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Preferred meetup times or clubs..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving} size="lg">
                Save Profile Changes
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
