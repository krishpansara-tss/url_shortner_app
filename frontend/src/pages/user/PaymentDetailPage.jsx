import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, CreditCard, XCircle } from 'lucide-react';
import { ConfirmDialog, CopyButton, ErrorState, TableSkeleton } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const STATUS_META = {
  PENDING: { icon: Clock, alertClass: 'alert-warning', label: 'Payment pending' },
  SUCCESS: { icon: CheckCircle2, alertClass: 'alert-success', label: 'Payment completed' },
  CANCELLED: { icon: XCircle, alertClass: 'alert-info', label: 'Payment cancelled' },
  FAILED: { icon: XCircle, alertClass: 'alert-error', label: 'Payment failed' },
};

const COMPLETION_MESSAGE = {
  CUSTOM_ALIAS: 'Payment completed. Your custom short URL is now active.',
  URL_RENEWAL: 'Payment completed. Link visit quota has been renewed.',
  URL_SLOT_PURCHASE: 'Payment completed. Additional URL slot added to your account.',
};

export default function PaymentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [payment, setPayment] = useState(location.state?.payment || null);
  const [loading, setLoading] = useState(!location.state?.payment);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchPayment = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/v1/payments/${id}`);
      setPayment(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load payment details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!location.state?.payment) {
      fetchPayment();
    }
  }, [fetchPayment, location.state?.payment]);

  const handleProcess = async () => {
    setProcessing(true);
    try {
      const res = await api.post(`/api/v1/payments/${id}/process`);
      setPayment(res.data);
      const msg = COMPLETION_MESSAGE[res.data.paymentType] || 'Payment completed.';
      toast.success(msg);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await api.post(`/api/v1/payments/${id}/cancel`);
      setPayment(res.data);
      setConfirmCancel(false);
      toast.success('Payment cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel payment');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-fade" style={{ maxWidth: 540 }}>
        <div className="page-header">
          <h1 className="page-title">Payment details</h1>
        </div>
        <TableSkeleton rows={5} cols={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade" style={{ maxWidth: 540 }}>
        <div className="page-header-row">
          <h1 className="page-title">Payment details</h1>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/payments')}>
            <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Back
          </button>
        </div>
        <ErrorState message={error} onRetry={fetchPayment} />
      </div>
    );
  }

  if (!payment) return null;

  const statusMeta = STATUS_META[payment.paymentStatus] || STATUS_META.PENDING;
  const StatusIcon = statusMeta.icon;
  const successCopy = COMPLETION_MESSAGE[payment.paymentType] || 'Payment completed.';

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Payment #{payment.paymentId}</h1>
          <p className="page-subtitle">Review charge details and complete checkout.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/payments')}>
          <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Back to payments
        </button>
      </div>

      <div style={{ maxWidth: 540 }}>
        <div className={`alert ${statusMeta.alertClass} mb-4`}>
          <StatusIcon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{statusMeta.label}</div>
            <div className="flex items-center gap-1 flex-wrap" style={{ fontSize: 'var(--text-12)', opacity: 0.92, marginTop: 2 }}>
              <span>Transaction ID:</span>
              <span className="text-mono">{payment.transactionId || 'Awaiting processing'}</span>
              {payment.transactionId && <CopyButton text={payment.transactionId} label="Copy transaction ID" />}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-accent-subtle)',
                  color: 'var(--color-accent-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-hidden="true"
              >
                <CreditCard size={20} strokeWidth={ICON_STROKE} />
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>
                  {payment.paymentType?.replace(/_/g, ' ')}
                </div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-24)', fontWeight: 600 }}>
                  ₹{payment.amount?.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="divider" />

          <div>
            <div className="info-row">
              <span className="info-label">Payment ID</span>
              <span className="info-value tabular-nums">#{payment.paymentId}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Charge type</span>
              <span className="info-value">{payment.paymentType?.replace(/_/g, ' ')}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Associated URL</span>
              <span className="info-value tabular-nums">{payment.urlId ? `#${payment.urlId}` : 'Account quota'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Created</span>
              <span className="info-value tabular-nums">
                {payment.createdAt ? new Date(payment.createdAt).toLocaleString() : '—'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Completed</span>
              <span className="info-value tabular-nums">
                {payment.completedAt ? new Date(payment.completedAt).toLocaleString() : '—'}
              </span>
            </div>
          </div>

          {payment.paymentStatus === 'PENDING' && (
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                className="btn btn-primary btn-lg flex-1"
                onClick={handleProcess}
                disabled={processing}
                aria-busy={processing}
              >
                {processing ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <>
                    <CreditCard size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Pay ₹{payment.amount?.toFixed(2)}
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-lg"
                onClick={() => setConfirmCancel(true)}
                disabled={processing}
              >
                Cancel
              </button>
            </div>
          )}

          {payment.paymentStatus === 'SUCCESS' && (
            <div className="alert alert-success mt-4">
              <CheckCircle2 size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span>{successCopy}</span>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
        title="Cancel payment"
        description="Cancel this pending transaction? Any reserved custom alias or renewal will remain inactive."
        confirmLabel="Cancel payment"
        destructive
        loading={cancelling}
      />
    </div>
  );
}
