import { FileText, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, statusToBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  deleteDigitalResource,
  fetchMyUploadedResources,
  uploadDigitalResource,
} from '../services/resourcesService';
import { RESOURCE_TYPES, SEMESTERS } from '../utils/constants';
import { formatFileSize, formatRelativeTime } from '../utils/formatters';
import { validatePdfFile, validateRequired } from '../utils/validators';

export function UploadResourcePage() {
  useDocumentTitle('Upload Study Resources');
  const { authUser, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    subject: '',
    semester: profile?.semester || SEMESTERS[0],
    resourceType: RESOURCE_TYPES[0],
    description: '',
  });
  const [file, setFile] = useState(null);
  const [copyrightAttested, setCopyrightAttested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    if (!authUser) return;
    try {
      const rows = await fetchMyUploadedResources(authUser.id);
      setHistory(rows);
    } catch {
      // handled gracefully
    }
  }, [authUser]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const checks = [
      validateRequired(form.title, 'Resource title'),
      validateRequired(form.subject, 'Subject'),
      validateRequired(form.description, 'Description'),
      validatePdfFile(file),
    ];
    const firstErr = checks.find(Boolean);
    if (firstErr) {
      setError(firstErr);
      return;
    }

    if (!copyrightAttested) {
      setError(
        'Please confirm that this resource is self-created or authorized educational material and contains no copyrighted textbooks or protected exam papers.'
      );
      return;
    }

    try {
      setSubmitting(true);
      await uploadDigitalResource({
        userId: authUser.id,
        campusId: profile.campus_id,
        ...form,
        file,
        copyrightAttested,
      });
      toast.success('Resource Uploaded', 'Your study PDF is now live for campus peers.');
      setForm({
        title: '',
        subject: '',
        semester: profile?.semester || SEMESTERS[0],
        resourceType: RESOURCE_TYPES[0],
        description: '',
      });
      setFile(null);
      setCopyrightAttested(false);
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this study resource?')) return;
    try {
      await deleteDigitalResource(id, authUser.id);
      toast.success('Removed', 'Resource deleted from your upload history.');
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      toast.error('Delete failed', err.message);
    }
  };

  return (
    <AppShell
      title="Upload Study Resources"
      subtitle="Share original notes, revision sheets, project templates, and practice sets"
      actions={
        <Button variant="secondary" size="sm" onClick={() => navigate('/resources')}>
          Browse All Resources
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Upload Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resource Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Operating Systems Unit 1-3 Handwritten Revision Notes"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="e.g. Operating Systems"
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
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resource Category *
              </label>
              <select
                value={form.resourceType}
                onChange={(e) => setForm((p) => ({ ...p, resourceType: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Description *
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Summarize covered topics, syllabus alignment, or how to use this template..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                PDF Document (Max 15 MB) *
              </label>
              <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#2563EB] bg-slate-50 cursor-pointer transition text-center">
                <Upload className="w-6 h-6 text-[#2563EB] mb-2" />
                <span className="text-sm font-medium text-[#0B1F3A]">
                  {file ? file.name : 'Click to select PDF file'}
                </span>
                <span className="text-xs text-slate-500 mt-0.5">
                  {file ? formatFileSize(file.size) : 'PDF only • Up to 15 MB'}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                checked={copyrightAttested}
                onChange={(e) => setCopyrightAttested(e.target.checked)}
                className="mt-0.5 rounded text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                <span className="font-semibold block mb-0.5">Copyright Compliance Declaration</span>
                I confirm this PDF is my own original work or an explicitly permitted open
                educational resource. It does NOT contain pirated textbooks, paid courses, or
                unauthorized exam papers.
              </span>
            </label>

            <Button type="submit" loading={submitting} size="lg" className="w-full">
              <ShieldCheck className="w-4 h-4" />
              Publish Educational Resource
            </Button>
          </form>
        </div>

        {/* Upload History */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 h-fit">
          <h3 className="font-bold text-[#0B1F3A]">My Upload History ({history.length})</h3>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              You haven&apos;t uploaded any study PDFs yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((item) => (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B1F3A] truncate">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.subject} &bull; {item.downloads_count} downloads &bull;{' '}
                        {formatRelativeTime(item.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={statusToBadgeVariant(item.status)}>{item.status}</Badge>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
