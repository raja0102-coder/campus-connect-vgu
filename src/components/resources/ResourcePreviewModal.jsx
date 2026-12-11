import { Download, ExternalLink, FileText } from 'lucide-react';
import { formatFileSize } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export function ResourcePreviewModal({ resource, open, onClose, onDownload }) {
  if (!resource) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={resource.title}
      subtitle={`${resource.subject} • ${resource.semester} • ${formatFileSize(resource.file_size_bytes)}`}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#2563EB]" />
            <span className="font-medium text-[#0B1F3A]">{resource.file_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={resource.file_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#2563EB] font-medium hover:underline"
            >
              Open in New Tab <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Button size="sm" onClick={() => onDownload(resource)}>
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </Button>
          </div>
        </div>

        <div className="w-full h-[60vh] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
          <iframe
            src={resource.file_url}
            title={resource.title}
            className="w-full h-full"
          />
        </div>

        <p className="text-xs text-slate-500">
          Original student-contributed resource. If you believe this file infringes copyright, please report it from the resources list.
        </p>
      </div>
    </Modal>
  );
}
