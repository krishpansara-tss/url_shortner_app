import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  RefreshCw,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const BADGE_CLASS_MAP = {
  ACTIVE: 'badge-active',
  INACTIVE: 'badge-inactive',
  EXPIRED: 'badge-expired',
  DISABLED: 'badge-disabled',
  DELETED: 'badge-deleted',
  PENDING: 'badge-pending',
  SUCCESS: 'badge-success',
  CANCELLED: 'badge-cancelled',
  FAILED: 'badge-failed',
  ADMIN: 'badge-admin',
  USER: 'badge-user',
  VERIFIED: 'badge-success',
  UNVERIFIED: 'badge-inactive',
};

const BADGE_LABEL_MAP = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  EXPIRED: 'Expired',
  DISABLED: 'Disabled',
  DELETED: 'Deleted',
  PENDING: 'Pending',
  SUCCESS: 'Success',
  CANCELLED: 'Cancelled',
  FAILED: 'Failed',
  ADMIN: 'Admin',
  USER: 'User',
  VERIFIED: 'Verified',
  UNVERIFIED: 'Unverified',
};

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <Link2 size={16} strokeWidth={2} />
    </span>
  );
}

export function StatusBadge({ status, showDot = true }) {
  const key = (status || '').toUpperCase();
  const cls = BADGE_CLASS_MAP[key] || 'badge-inactive';
  const label = BADGE_LABEL_MAP[key] || status || 'Unknown';
  return (
    <span className={`badge ${cls}`}>
      {showDot && <span className="badge-dot" aria-hidden="true" />}
      {label}
    </span>
  );
}

export function CopyButton({ text, label = 'Copy short link', variant = 'icon' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Unable to copy link');
    }
  };

  if (variant === 'button') {
    return (
      <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
        {copied ? (
          <Check size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
        ) : (
          <Copy size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
        )}
        {copied ? 'Copied' : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon-sm"
      onClick={handleCopy}
      title={copied ? 'Copied' : label}
      aria-label={copied ? 'Copied to clipboard' : label}
    >
      {copied ? (
        <Check size={16} strokeWidth={ICON_STROKE} className="text-success" aria-hidden="true" />
      ) : (
        <Copy size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
      )}
    </button>
  );
}

/** High-contrast custom tooltip for Recharts bar visualizations. */
export function ChartTooltip({ active, payload, label, labelPrefix = '' }) {
  if (!active || !payload?.length) return null;
  const heading = label ?? payload[0]?.name ?? '';
  return (
    <div className="chart-tooltip">
      {heading !== '' && (
        <div className="chart-tooltip-title">
          {labelPrefix}
          {heading}
        </div>
      )}
      {payload.map((entry, idx) => {
        const swatch = entry.payload?.color || entry.fill || entry.color || 'var(--color-accent)';
        const displayName = entry.name === 'count' ? 'Count' : entry.name;
        return (
          <div key={`${entry.dataKey || displayName}-${idx}`} className="chart-tooltip-row">
            <span className="chart-tooltip-name">
              <span className="chart-legend-dot" style={{ backgroundColor: swatch }} aria-hidden="true" />
              {displayName}
            </span>
            <strong className="chart-tooltip-value tabular-nums">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </strong>
          </div>
        );
      })}
    </div>
  );
}

export function PasswordStrength({ password }) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const colors = [
    'var(--color-error-solid)',
    'var(--color-error-solid)',
    'var(--color-warning-solid)',
    'var(--color-success-solid)',
    'var(--color-success-solid)',
  ];
  const textColors = [
    'var(--color-error)',
    'var(--color-error)',
    'var(--color-warning)',
    'var(--color-success)',
    'var(--color-success)',
  ];
  const barColor = colors[score];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="strength-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="strength-bar"
            style={{ backgroundColor: score >= level ? barColor : 'var(--color-border)' }}
          />
        ))}
      </div>
      <div className="form-hint mt-2" style={{ color: textColors[score], fontWeight: 500 }}>
        Strength: {labels[score]}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Link2, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={20} strokeWidth={ICON_STROKE} />
      </div>
      <div className="empty-state-title">{title}</div>
      {description && <p className="empty-state-desc">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <div className="card" role="alert">
      <div className="empty-state">
        <div className="empty-state-icon" style={{ color: 'var(--color-error)' }} aria-hidden="true">
          <AlertTriangle size={20} strokeWidth={ICON_STROKE} />
        </div>
        <div className="empty-state-title">{title}</div>
        <p className="empty-state-desc">{message || 'An unexpected error occurred while fetching data.'}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            <RefreshCw size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 440, roleType = 'dialog' }) {
  const modalRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const previousActive = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusable = () => {
      if (!modalRef.current) return [];
      return Array.from(
        modalRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusTimer = window.setTimeout(() => {
      const focusables = getFocusable();
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        modalRef.current?.focus();
      }
    }, 0);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousActive && typeof previousActive.focus === 'function') {
        previousActive.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      role={roleType}
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" ref={modalRef} tabIndex={-1} style={{ maxWidth }}>
        <div className="modal-header">
          <h2 id={titleId} className="modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon-sm"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      maxWidth={410}
      roleType="alertdialog"
    >
      <p
        className="text-pretty"
        style={{
          fontSize: 'var(--text-14)',
          color: 'var(--color-secondary)',
          marginBottom: 'var(--space-6)',
          lineHeight: 1.55,
        }}
      >
        {description}
      </p>
      <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button
          type="button"
          className={`btn ${destructive ? 'btn-danger-solid' : 'btn-primary'}`}
          onClick={onConfirm}
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? <span className="spinner" aria-hidden="true" /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const visibleCount = Math.min(totalPages, 7);
  const start = Math.max(0, Math.min(page - 3, totalPages - visibleCount));
  const pages = Array.from({ length: visibleCount }, (_, idx) => start + idx);

  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="tabular-nums" style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>
        Page {page + 1} of {totalPages}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`pagination-btn tabular-nums ${p === page ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p + 1}
          </button>
        ))}
        <button
          type="button"
          className="pagination-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Next page"
        >
          Next
          <ChevronRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="kpi-strip" aria-busy="true" aria-label="Loading metrics">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="kpi-cell">
          <div className="skeleton" style={{ width: '55%', height: 12 }} />
          <div className="skeleton" style={{ width: '40%', height: 28, marginTop: 6 }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="card card-flush" aria-busy="true" aria-label="Loading table">
      <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="skeleton" style={{ width: '160px', height: 14 }} />
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 'var(--space-4)',
            padding: 'var(--space-4) var(--space-5)',
            borderBottom: r === rows - 1 ? 'none' : '1px solid var(--color-border)',
          }}
        >
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="skeleton" style={{ height: 14, width: c === 0 ? '70%' : '85%' }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardListSkeleton({ rows = 4 }) {
  return (
    <div className="url-list" aria-busy="true" aria-label="Loading links">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="url-row">
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="skeleton" style={{ width: '220px', height: 15 }} />
            <div className="skeleton" style={{ width: '340px', maxWidth: '100%', height: 12 }} />
            <div className="skeleton" style={{ width: '180px', height: 12 }} />
          </div>
          <div className="skeleton" style={{ width: 96, height: 32 }} />
        </div>
      ))}
    </div>
  );
}
