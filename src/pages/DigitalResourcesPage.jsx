import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Flag,
  Search,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingState } from '../components/common/LoadingState';
import { AppShell } from '../components/layout/AppShell';
import { ReportModal } from '../components/marketplace/ReportModal';
import { ResourcePreviewModal } from '../components/resources/ResourcePreviewModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  fetchDigitalResources,
  recordResourceDownload,
} from '../services/resourcesService';
import { RESOURCE_TYPES, SEMESTERS } from '../utils/constants';
import { formatFileSize, formatRelativeTime } from '../utils/formatters';

export function DigitalResourcesPage() {
  useDocumentTitle('Digital Study Resources');
  const { profile } = useAuth();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('All');
  const [resourceType, setResourceType] = useState('All');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewResource, setPreviewResource] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const loadResources = useCallback(async () => {
    if (!profile?.campus_id) return;
    try {
      setLoading(true);
      setError('');
      const rows = await fetchDigitalResources({
        campusId: profile.campus_id,
        search: debouncedSearch,
        semester,
        resourceType,
      });
      setResources(rows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [profile?.campus_id, debouncedSearch, semester, resourceType]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  useEffect(() => {
    if (!profile?.campus_id || !isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel(`resources-${profile.campus_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'resources',
          filter: `campus_id=eq.${profile.campus_id}`,
        },
        () => {
          loadResources();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.campus_id, loadResources]);

  const handleDownload = async (res) => {
    try {
      await recordResourceDownload(res.id);
      setResources((prev) =>
        prev.map((item) =>
          item.id === res.id
            ? { ...item, downloads_count: (item.downloads_count || 0) + 1 }
            : item
        )
      );
      window.open(res.file_url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('Download failed', err.message);
    }
  };

  return (
    <AppShell
      title="Digital Study Resources"
      subtitle="Self-created notes, study guides, revision sheets, project templates & practice questions"
      actions={
        <Link to="/resources/upload">
          <Button size="sm">
            <Upload className="w-4 h-4" />
            Upload PDF Resource
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Copyright Compliance Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Original Educational Content Policy</p>
            <p className="text-amber-900 mt-0.5">
              Only self-created notes, study guides, revision materials, project templates, and
              original practice questions are permitted. Copyrighted textbooks, paid courses, and
              protected exam papers are strictly prohibited.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, subject, or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Resource Types</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <ErrorBanner message={error} onRetry={loadResources} />

        {loading ? (
          <LoadingState message="Loading campus study resources..." />
        ) : resources.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No study resources match your filters"
            description="Contribute your self-created revision notes or project templates to help fellow students."
            action={
              <Link to="/resources/upload">
                <Button>Upload Study Resource</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((res) => (
              <div
                key={res.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <Badge variant="blue">{res.resource_type}</Badge>
                  </div>

                  <div>
                    <h3 className="font-bold text-[#0B1F3A] text-base line-clamp-1">{res.title}</h3>
                    <p className="text-xs font-semibold text-[#2563EB] mt-0.5">
                      {res.subject} &bull; {res.semester}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {res.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      By {res.uploader?.full_name || 'Student'} &bull;{' '}
                      {formatRelativeTime(res.created_at)}
                    </span>
                    <span>
                      {formatFileSize(res.file_size_bytes)} &bull; {res.downloads_count} downloads
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => setPreviewResource(res)}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDownload(res)}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </Button>
                    <button
                      type="button"
                      onClick={() => setReportTarget(res)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Report copyright or policy issue"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ResourcePreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onClose={() => setPreviewResource(null)}
        onDownload={handleDownload}
      />

      {reportTarget && (
        <ReportModal
          open={Boolean(reportTarget)}
          onClose={() => setReportTarget(null)}
          targetType="copyright"
          targetId={reportTarget.id}
          targetLabel={reportTarget.title}
        />
      )}
    </AppShell>
  );
}
