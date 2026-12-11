import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { submitReport } from '../../services/marketplaceService';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

const REPORT_REASONS = {
  listing: ['Prohibited or unsafe item', 'Misleading description or price', 'Spam / duplicate listing', 'Suspected scam'],
  copyright: ['Copyrighted textbook or paid course', 'Leaked or protected exam paper', 'Unauthorized third-party material'],
  resource: ['Incorrect or irrelevant content', 'Low quality / corrupted PDF', 'Copyright infringement'],
  user: ['Harassment or abusive behavior', 'No-show / deceptive conduct', 'Impersonation'],
};

export function ReportModal({ open, onClose, targetType, targetId, targetLabel }) {
  const { authUser, profile } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState((REPORT_REASONS[targetType] || REPORT_REASONS.listing)[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reasons = REPORT_REASONS[targetType] || REPORT_REASONS.listing;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!details.trim()) {
      toast.warning('Details required', 'Please briefly describe the issue for campus admin review.');
      return;
    }

    try {
      setSubmitting(true);
      await submitReport({
        reporterId: authUser.id,
        campusId: profile.campus_id,
        targetType,
        targetId,
        reason,
        details,
      });
      toast.success('Report Submitted', 'Campus administrators have received your report for review.');
      setDetails('');
      onClose();
    } catch (err) {
      toast.error('Unable to submit report', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit Report to Campus Admin"
      subtitle={targetLabel ? `Reporting: ${targetLabel}` : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Additional Context
          </label>
          <textarea
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Explain why this violates campus or copyright policy..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            required
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={submitting}>
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
