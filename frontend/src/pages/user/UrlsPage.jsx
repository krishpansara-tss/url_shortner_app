import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ExternalLink, Eye, Link2, Plus, RotateCw, Search, ToggleRight, Trash2 } from 'lucide-react';
import {
  CardListSkeleton,
  ConfirmDialog,
  CopyButton,
  EmptyState,
  ErrorState,
  Pagination,
  StatusBadge,
} from '../../components/ui';
import api, { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;
const STATUS_FILTERS = ['ALL', 'ACTIVE', 'INACTIVE', 'EXPIRED', 'DELETED'];

export default function UrlsPage() {
  const navigate = useNavigate();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUrls = useCallback(async (p = page) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/v1/urls?page=${p}&size=10`);
      setUrls(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your links.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchUrls(page);
  }, [fetchUrls, page]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/v1/urls/delete/${deleteTarget.urlId}`);
      toast.success('Short URL deleted');
      setDeleteTarget(null);
      fetchUrls(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete URL');
    } finally {
      setDeleting(false);
    }
  };

  const handleRenew = async (urlId) => {
    try {
      const res = await api.post(`/api/v1/urls/${urlId}/renew`);
      toast.success('Renewal initiated. Complete payment to reactivate.');
      navigate(`/payments/${res.data.paymentId}`, { state: { payment: res.data } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate renewal');
    }
  };

  const handleActivate = async (urlId, status) => {
    if (status === 'ACTIVE') {
      toast.error('Use the admin panel to deactivate URLs');
      return;
    }
    try {
      await api.patch(`/api/v1/urls/active/${urlId}`);
      toast.success('Short URL activated');
      fetchUrls(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to activate URL');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = urls.filter((u) => {
    const matchesStatus = statusFilter === 'ALL' || u.urlStatus === statusFilter;
    const matchesSearch =
      !q || u.shortUrl?.toLowerCase().includes(q) || u.longUrl?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">My URLs</h1>
          <p className="page-subtitle">Manage redirects, inspect visit quotas, and renew or remove links.</p>
        </div>
        <Link to="/urls/create" className="btn btn-primary">
          <Plus size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          Create URL
        </Link>
      </div>

      {!error && urls.length > 0 && (
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Filter links by status">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="search-bar">
            <Search size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            <input
              aria-label="Filter links by slug or URL"
              placeholder="Filter current page..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={() => fetchUrls(page)} />
      ) : loading ? (
        <CardListSkeleton rows={4} />
      ) : urls.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Link2}
            title="No short links yet"
            description="Shorten your first link to share it and monitor visit limits here."
            action={
              <Link to="/urls/create" className="btn btn-primary">
                <Plus size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                Create URL
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Search}
            title="No matching links"
            description="No links on this page match your active status filter or search query."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="url-list">
            {filtered.map((url) => {
              const shortCode = url.shortUrl?.split('/').pop();
              const fullRedirectUrl = `${API_BASE_URL}/api/v1/urls/redirect/${shortCode}`;
              const isExpired =
                url.urlStatus === 'EXPIRED' || (url.remainingVisits !== null && url.remainingVisits <= 0);
              const pct =
                url.visitLimit && url.visitLimit > 0
                  ? Math.min(100, Math.round(((url.totalVisits || 0) / url.visitLimit) * 100))
                  : null;

              return (
                <article key={url.urlId} className="url-row">
                  <div className="url-row-main">
                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={fullRedirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="url-short-link"
                      >
                        {url.shortUrl}
                      </a>
                      <CopyButton text={fullRedirectUrl} />
                      <a
                        href={url.longUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-icon-sm"
                        title="Open destination URL"
                        aria-label={`Open original URL for ${url.shortUrl}`}
                      >
                        <ExternalLink size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                      </a>
                      <StatusBadge status={url.urlStatus} />
                    </div>

                    <div className="url-long-text" title={url.longUrl}>
                      {url.longUrl}
                    </div>

                    <div className="url-meta-line">
                      <span className="url-meta-item">
                        <Eye size={12} strokeWidth={ICON_STROKE} aria-hidden="true" />
                        {url.totalVisits} visits
                      </span>
                      <span className="url-meta-item">
                        <Clock size={12} strokeWidth={ICON_STROKE} aria-hidden="true" />
                        {url.remainingVisits ?? 'Unlimited'} remaining
                      </span>
                      <span className="url-meta-item">
                        <Calendar size={12} strokeWidth={ICON_STROKE} aria-hidden="true" />
                        Created {new Date(url.createdAt).toLocaleDateString()}
                      </span>
                      {url.expiresAt && (
                        <span className="url-meta-item text-warning">
                          Expires {new Date(url.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                      {pct !== null && (
                        <span className="url-meta-item" style={{ minWidth: 90 }}>
                          <span className="progress-track" style={{ width: 64, height: 4 }} aria-hidden="true">
                            <span className="progress-fill" style={{ display: 'block', width: `${pct}%` }} />
                          </span>
                          <span>{pct}%</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap" style={{ flexShrink: 0 }}>
                    {isExpired && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleRenew(url.urlId)}
                      >
                        <RotateCw size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                        Renew visits
                      </button>
                    )}
                    {url.urlStatus === 'INACTIVE' && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => handleActivate(url.urlId, url.urlStatus)}
                      >
                        <ToggleRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                        Activate
                      </button>
                    )}
                    <Link to={`/urls/${url.urlId}`} className="btn btn-secondary btn-sm">
                      Details
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger btn-icon-sm"
                      onClick={() => setDeleteTarget(url)}
                      aria-label={`Delete ${url.shortUrl}`}
                      title="Delete URL"
                    >
                      <Trash2 size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete short URL"
        description={`Delete "${deleteTarget?.shortUrl}"? Visitors following this link will no longer be redirected.`}
        confirmLabel="Delete URL"
        destructive
        loading={deleting}
      />
    </div>
  );
}
