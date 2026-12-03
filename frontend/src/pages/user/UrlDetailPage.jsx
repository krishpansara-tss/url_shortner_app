import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, ExternalLink, Eye, Play, RotateCw, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip, ConfirmDialog, CopyButton, ErrorState, StatusBadge, TableSkeleton } from '../../components/ui';
import api, { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;
const CHART_AXIS_TICK = { fill: '#334155', fontSize: 12, fontWeight: 500 };

export default function UrlDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dateExpired, setDateExpired] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/v1/urls/${id}`);
      setUrl(res.data);
      setDateExpired(Boolean(res.data?.expiresAt && new Date(res.data.expiresAt).getTime() < Date.now()));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load URL details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/api/v1/urls/delete/${id}`);
      toast.success('Short URL deleted');
      navigate('/urls');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete URL');
      setDeleting(false);
    }
  };

  const handleRenew = async () => {
    try {
      const res = await api.post(`/api/v1/urls/${id}/renew`);
      toast.success('Renewal initiated. Complete payment to reactivate.');
      navigate(`/payments/${res.data.paymentId}`, { state: { payment: res.data } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate renewal');
    }
  };

  const handleActivate = async () => {
    try {
      await api.patch(`/api/v1/urls/active/${id}`);
      toast.success('Short URL activated');
      setUrl((prev) => ({ ...prev, urlStatus: 'ACTIVE' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to activate URL');
    }
  };

  if (loading) {
    return (
      <div className="animate-fade">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Link details</h1>
            <p className="page-subtitle">Redirect target, visit usage, and lifecycle actions.</p>
          </div>
        </div>
        <TableSkeleton rows={4} cols={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Link details</h1>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/urls')}>
            <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Back to URLs
          </button>
        </div>
        <ErrorState message={error} onRetry={fetchDetail} />
      </div>
    );
  }

  if (!url) return null;

  const shortCode = url.shortUrl?.split('/').pop();
  const redirectUrl = `${API_BASE_URL}/api/v1/urls/redirect/${shortCode}`;
  const isExpired = url.urlStatus === 'EXPIRED' || (url.remainingVisits !== null && url.remainingVisits <= 0);
  const usageRatio =
    url.visitLimit && url.visitLimit > 0
      ? Math.min(100, Math.round(((url.totalVisits || 0) / url.visitLimit) * 100))
      : null;

  const chartData = [
    { name: 'Used', count: url.totalVisits ?? 0, color: '#2563eb' },
    { name: 'Remaining', count: url.remainingVisits ?? 0, color: '#10b981' },
  ];

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Link details</h1>
          <p className="page-subtitle">Redirect target, visit usage, and lifecycle controls.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/urls')}>
          <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Back to URLs
        </button>
      </div>

      <div className="card mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="mb-2">
              <StatusBadge status={url.urlStatus} />
            </div>
            <div className="text-mono text-accent" style={{ fontSize: 'var(--text-20)', fontWeight: 600, wordBreak: 'break-all' }}>
              {url.shortUrl}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <CopyButton text={redirectUrl} label="Copy link" variant="button" />
            <a href={redirectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              <ExternalLink size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Open redirect
            </a>
          </div>
        </div>

        <div className="divider" />

        <div>
          <div className="form-label mb-2">Destination URL</div>
          <a
            href={url.longUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              fontSize: 'var(--text-14)',
              color: 'var(--color-secondary)',
              wordBreak: 'break-all',
            }}
          >
            {url.longUrl}
          </a>
        </div>
      </div>

      <div className="grid-2 mb-6">
        <section className="card" aria-labelledby="analytics-heading">
          <h2 id="analytics-heading" className="section-title mb-4">
            Visit quota
          </h2>

          {usageRatio !== null && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2" style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>
                <span>Quota consumed</span>
                <span className="tabular-nums">{usageRatio}%</span>
              </div>
              <div className="progress-track" role="progressbar" aria-valuenow={usageRatio} aria-valuemin={0} aria-valuemax={100}>
                <div className="progress-fill" style={{ width: `${usageRatio}%` }} />
              </div>
            </div>
          )}

          <div style={{ width: '100%', height: 132 }} className="mb-4" role="img" aria-label="Visits used versus remaining quota">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  stroke="#cbd5e1"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#cbd5e1"
                  tick={CHART_AXIS_TICK}
                  width={84}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }} />
                <Bar dataKey="count" name="Visits" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <div className="info-row">
              <span className="info-label">Total visits</span>
              <span className="info-value tabular-nums">{url.totalVisits?.toLocaleString() ?? 0}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Remaining visits</span>
              <span className="info-value tabular-nums">{url.remainingVisits?.toLocaleString() ?? 'Unlimited'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Visit limit</span>
              <span className="info-value tabular-nums">{url.visitLimit?.toLocaleString() ?? 'Unlimited'}</span>
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="section-title mb-4">
            Timeline
          </h2>
          <div>
            <div className="info-row">
              <span className="info-label flex items-center gap-2">
                <Calendar size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Created
              </span>
              <span className="info-value tabular-nums">
                {url.createdAt ? new Date(url.createdAt).toLocaleString() : '—'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label flex items-center gap-2">
                <Eye size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Last accessed
              </span>
              <span className="info-value tabular-nums">
                {url.lastAccessedAt ? new Date(url.lastAccessedAt).toLocaleString() : 'Never'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label flex items-center gap-2">
                <Clock size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Expires at
              </span>
              <span className={`info-value tabular-nums ${dateExpired ? 'text-error' : ''}`}>
                {url.expiresAt ? new Date(url.expiresAt).toLocaleString() : 'Never'}
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="actions-heading">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 id="actions-heading" className="section-title">
              Lifecycle actions
            </h2>
            <p className="text-muted" style={{ fontSize: 'var(--text-12)', marginTop: 2 }}>
              Renew exhausted visit quotas, activate inactive routes, or permanently remove this link.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isExpired && (
              <button type="button" className="btn btn-primary" onClick={handleRenew}>
                <RotateCw size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Renew visits
              </button>
            )}
            {url.urlStatus === 'INACTIVE' && (
              <button type="button" className="btn btn-success" onClick={handleActivate}>
                <Play size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Activate URL
              </button>
            )}
            <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Delete URL
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete short URL"
        description={`Delete "${url.shortUrl}"? This cannot be undone and existing redirects will stop working.`}
        confirmLabel="Delete URL"
        destructive
        loading={deleting}
      />
    </div>
  );
}
