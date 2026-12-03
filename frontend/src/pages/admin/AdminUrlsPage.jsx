import { useCallback, useEffect, useState } from 'react';
import { Link2, Search } from 'lucide-react';
import { CopyButton, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from '../../components/ui';
import api, { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;
const URL_STATUSES = ['ACTIVE', 'INACTIVE', 'EXPIRED', 'DISABLED', 'DELETED'];
const FILTER_OPTIONS = ['ALL', ...URL_STATUSES];

export default function AdminUrlsPage() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUrls = useCallback(async (p = page) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/v1/admin/urls?page=${p}&size=10`);
      setUrls(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load URLs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchUrls(page);
  }, [fetchUrls, page]);

  const handleStatusChange = async (urlId, status) => {
    setUpdatingId(urlId);
    try {
      const res = await api.patch(`/api/v1/admin/urls/${urlId}/status?status=${status}`);
      setUrls((prev) => prev.map((u) => (u.urlId === urlId ? { ...u, urlStatus: res.data.urlStatus } : u)));
      toast.success(`URL status set to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update URL status');
    } finally {
      setUpdatingId(null);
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
      <div className="page-header">
        <h1 className="page-title">Manage URLs</h1>
        <p className="page-subtitle">Inspect and moderate all shortened links across the platform.</p>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Filter URLs by status">
          {FILTER_OPTIONS.map((status) => (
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
            aria-label="Search URLs"
            placeholder="Filter current page..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => fetchUrls(page)} />
      ) : loading && urls.length === 0 ? (
        <TableSkeleton rows={5} cols={8} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Link2}
            title="No URLs found"
            description={
              search || statusFilter !== 'ALL'
                ? 'No links on this page match your active filter criteria.'
                : 'No links have been created yet.'
            }
          />
        </div>
      ) : (
        <>
          <div className="card card-flush">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Short URL</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Visits</th>
                    <th>Remaining</th>
                    <th>User</th>
                    <th>Created</th>
                    <th>Update status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((url) => {
                    const code = url.shortUrl?.split('/').pop();
                    const redirectHref = `${API_BASE_URL}/api/v1/urls/redirect/${code}`;
                    return (
                      <tr key={url.urlId}>
                        <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                          #{url.urlId}
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <a
                              href={redirectHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="url-short-link"
                            >
                              {url.shortUrl}
                            </a>
                            <CopyButton text={redirectHref} />
                          </div>
                        </td>
                        <td>
                          <span
                            title={url.longUrl}
                            style={{
                              display: 'block',
                              maxWidth: 200,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontSize: 'var(--text-12)',
                            }}
                          >
                            {url.longUrl}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={url.urlStatus} />
                        </td>
                        <td className="tabular-nums">{url.totalVisits?.toLocaleString()}</td>
                        <td className="tabular-nums">{url.remainingVisits?.toLocaleString() ?? '—'}</td>
                        <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                          #{url.userId}
                        </td>
                        <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                          {url.createdAt ? new Date(url.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          <select
                            className="form-select"
                            aria-label={`Status for ${url.shortUrl}`}
                            value={url.urlStatus}
                            onChange={(e) => handleStatusChange(url.urlId, e.target.value)}
                            disabled={updatingId === url.urlId}
                          >
                            {URL_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
