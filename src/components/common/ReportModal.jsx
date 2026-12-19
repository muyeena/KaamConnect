import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { REPORT_REASONS } from '../../constants/categories';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { submitJobReport } from '../../services/reportService';

export default function ReportModal({ isOpen, onClose, job }) {
  const { user, displayName, isAuthenticated, isFirebaseConfigured } = useAuth();
  const toast = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      toast.warning('Connect Firebase credentials in .env to submit live moderation reports.');
      return;
    }
    if (!isAuthenticated || !user?.uid) {
      toast.error('Please log in before reporting a listing.');
      return;
    }
    if (job.isDemo) {
      toast.info('Sample demo listings cannot be reported to the live admin queue.');
      onClose?.();
      return;
    }
    setSubmitting(true);
    try {
      await submitJobReport({
        reporterId: user.uid,
        reporterName: displayName,
        job,
        reason,
        details,
      });
      toast.success('Report submitted. Our admin team will review this listing.');
      setDetails('');
      onClose?.();
    } catch (err) {
      toast.error(err.message || 'Could not submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Job Listing"
      subtitle={`Flagging: ${job.title}`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="kc-label">Reason for report</label>
          <select
            className="kc-input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="kc-label">Additional details (optional)</label>
          <textarea
            className="kc-input min-h-[100px] resize-none"
            placeholder="Briefly explain what seems wrong with this listing..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={500}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={submitting}>
            <Flag className="h-4 w-4" />
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
