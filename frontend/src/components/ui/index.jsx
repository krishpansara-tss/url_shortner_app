import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  Moon,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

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
        {copied ? <Check size={16} strokeWidth={ICON_STROKE} /> : <Copy size={16} strokeWidth={ICON_STROKE} />}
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
        <Check size={16} strokeWidth={ICON_STROKE} className="text-success" />
      ) : (
        <Copy size={16} strokeWidth={ICON_STROKE} />
      )}
    </button>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon-sm"
      onClick={toggleTheme}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={16} strokeWidth={ICON_STROKE} /> : <Moon size={16} strokeWidth={ICON_STROKE} />}
    </button>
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
    <div className="card">
      <div className="empty-state">
        <div className="empty-state-icon" style={{ color: 'var(--color-error)' }} aria-hidden="true">
          <AlertTriangle size={20} strokeWidth={ICON_STROKE} />
        </div>
        <div className="empty-state-title">{title}</div>
        <p className="empty-state-desc">{message || 'An unexpected error occurred while fetching data.'}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            <RefreshCw size={16} strokeWidth={ICON_STROKE} /> Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 440 }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon-sm"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={16} strokeWidth={ICON_STROKE} />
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
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} maxWidth={400}>
      <p style={{ fontSize: 'var(--text-14)', color: 'var(--color-secondary)', marginBottom: 'var(--space-6)', lineHeight: 1.55 }}>
        {description}
      </p>
      <div className="flex gap-2 justify-between" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button
          type="button"
          className={`btn ${destructive ? 'btn-danger-solid' : 'btn-primary'}`}
          onClick={onConfirm}
          disabled={loading}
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
      <span style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>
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
          <ChevronLeft size={16} strokeWidth={ICON_STROKE} />
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`pagination-btn ${p === page ? 'active' : ''}`}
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
          <ChevronRight size={16} strokeWidth={ICON_STROKE} />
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
