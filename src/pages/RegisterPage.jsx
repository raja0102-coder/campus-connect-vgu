import { CheckCircle2, ImagePlus, MailCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button } from '../components/common/Button';
import { ConfigNotice } from '../components/common/ConfigNotice';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { HostelSelector } from '../components/common/HostelSelector';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { fetchCampuses, registerStudent } from '../services/authService';
import { SEMESTERS } from '../utils/constants';
import {
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
} from '../utils/validators';

export function RegisterPage() {
  useDocumentTitle('Student Registration');
  const { isSupabaseConfigured } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [campuses, setCampuses] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    collegeName: '',
    customCollege: '',
    courseBranch: '',
    semester: SEMESTERS[0],
    hostelCategory: '',
    hostelName: '',
    buildingNumber: '',
    roomNumber: '',
    phone: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    fetchCampuses()
      .then((list) => {
        setCampuses(list);
        if (list.length > 0) {
          const first = list[0];
          const defaultBoys = first.boys_hostels?.[0];
          const defaultGirls = first.girls_hostels?.[0];
          setForm((prev) => ({
            ...prev,
            collegeName: first.name,
            hostelCategory: defaultBoys ? 'Boys Hostel' : defaultGirls ? 'Girls Hostel' : '',
            hostelName: defaultBoys || defaultGirls || first.hostels?.[0] || '',
          }));
        }
      })
      .catch(() => {});
  }, [isSupabaseConfigured]);

  const selectedCampus = campuses.find((c) => c.name === form.collegeName) || null;

  const handleChange = (field, value) => {
    if (field === 'collegeName') {
      const nextCampus = campuses.find((c) => c.name === value) || null;
      const defaultBoys = nextCampus?.boys_hostels?.[0];
      const defaultGirls = nextCampus?.girls_hostels?.[0];
      setForm((prev) => ({
        ...prev,
        collegeName: value,
        hostelCategory: defaultBoys ? 'Boys Hostel' : defaultGirls ? 'Girls Hostel' : '',
        hostelName: defaultBoys || defaultGirls || nextCampus?.hostels?.[0] || '',
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Profile photo must be a valid image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Profile photo must be 4 MB or smaller.');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalCollege =
      form.collegeName === '__other__' ? form.customCollege : form.collegeName;

    const checks = [
      validateRequired(form.fullName, 'Student full name'),
      validateEmail(form.email),
      validatePassword(form.password),
      validateRequired(finalCollege, 'College name'),
      validateRequired(form.courseBranch, 'Course and branch'),
      validateRequired(form.hostelName, 'Hostel name'),
      validatePhone(form.phone),
    ];

    const firstError = checks.find(Boolean);
    if (firstError) {
      setError(firstError);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const result = await registerStudent({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        collegeName: finalCollege,
        courseBranch: form.courseBranch,
        semester: form.semester,
        hostelCategory: form.hostelCategory,
        hostelName: form.hostelName,
        buildingNumber: form.buildingNumber,
        roomNumber: form.roomNumber,
        phone: form.phone,
        avatarFile,
      });

      if (result.needsEmailVerification) {
        setRegisteredEmail(form.email);
        toast.success(
          'Registration Submitted',
          'Please verify your student email to activate your Campus Connect account.'
        );
      } else {
        toast.success('Account Created', 'Welcome to Campus Connect!');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <MailCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">Verify Your Student Email</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            We sent a verification link to <span className="font-semibold text-[#0B1F3A]">{registeredEmail}</span>.
            Click the link in your inbox, then sign in. Once your campus admin approves your membership, all campus services unlock.
          </p>
          <div className="pt-2">
            <Link to="/login">
              <Button className="w-full">Go to Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <BrandLogo to="/" showTagline size="lg" />
          <h1 className="mt-5 text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
            Create Your Student Account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Join your verified college community for marketplace, study notes, and hostel delivery.
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <ConfigNotice compact />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <ErrorBanner message={error} />

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Profile photo */}
              <div className="flex items-center gap-4">
                <label className="relative cursor-pointer group">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden group-hover:border-[#2563EB] transition">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">Profile Photo (Optional)</p>
                  <p className="text-xs text-slate-500">
                    Helps campus buyers, sellers, and delivery recipients recognize you.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="aarav@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    College / University Name *
                  </label>
                  <select
                    value={form.collegeName}
                    onChange={(e) => handleChange('collegeName', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  >
                    <option value="">Select your campus</option>
                    {campuses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.city})
                      </option>
                    ))}
                    <option value="__other__">Other College / Enter Manually</option>
                  </select>
                </div>

                {form.collegeName === '__other__' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Enter College Name *
                    </label>
                    <input
                      type="text"
                      value={form.customCollege}
                      onChange={(e) => handleChange('customCollege', e.target.value)}
                      placeholder="Full college or university name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course &amp; Branch *
                  </label>
                  <input
                    type="text"
                    value={form.courseBranch}
                    onChange={(e) => handleChange('courseBranch', e.target.value)}
                    placeholder="e.g. B.Tech CSE"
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
                    onChange={(e) => handleChange('semester', e.target.value)}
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
                    campus={selectedCampus}
                    hostelCategory={form.hostelCategory}
                    hostelName={form.hostelName}
                    onChange={({ hostelCategory, hostelName }) =>
                      setForm((prev) => ({ ...prev, hostelCategory, hostelName }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Building / Floor
                  </label>
                  <input
                    type="text"
                    value={form.buildingNumber}
                    onChange={(e) => handleChange('buildingNumber', e.target.value)}
                    placeholder="e.g. Block A, 2nd Floor"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Room Number
                  </label>
                  <input
                    type="text"
                    value={form.roomNumber}
                    onChange={(e) => handleChange('roomNumber', e.target.value)}
                    placeholder="e.g. 304"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Min 8 chars, letters & numbers"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  Only verified and approved campus members gain access to marketplace listings,
                  original study resources, and campus package delivery.
                </span>
              </div>

              <Button type="submit" loading={submitting} size="lg" className="w-full">
                Create Verified Student Account
              </Button>
            </form>

            <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
