import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, CheckCircle2, Layers, Link2, Plus, ShoppingBag } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { ChartTooltip, CopyButton, EmptyState, ErrorState, StatsSkeleton, StatusBadge, TableSkeleton } from '../../components/ui';
import api, { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;
const CHART_AXIS_TICK = { fill: '#334155', fontSize: 12, fontWeight: 500 };

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [usage, setUsage] = useState(null);
  const [recentUrls, setRecentUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buyingSlot, setBuyingSlot] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usageRes, urlsRes] = await Promise.all([
        api.get('/api/v1/users/me/usage'),
        api.get('/api/v1/urls?page=0&size=5'),
      ]);
      setUsage(usageRes.data);
      setRecentUrls(urlsRes.data.content || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load workspace metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleBuySlot = async () => {
    setBuyingSlot(true);
    try {
      const res = await api.post('/api/v1/payments', { paymentType: 'URL_SLOT_PURCHASE' });
      toast.success('Slot purchase initiated');
      navigate(`/payments/${res.data.paymentId}`, { state: { payment: res.data } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate slot purchase');
    } finally {
      setBuyingSlot(false);
    }
  };

  const firstName = user?.name?.split(' ')[0];

  const stats = [
    { label: 'Total URLs', value: usage?.totalUrlsCreated ?? 0, icon: Link2 },
    { label: 'Total visits', value: usage?.totalUrlVisits ?? 0, icon: BarChart3 },
    { label: 'Active links', value: usage?.activeUrlsCount ?? 0, icon: CheckCircle2 },
    { label: 'Remaining slots', value: usage?.remainingUrlSlots ?? 0, icon: Layers },
  ];

  const chartData = recentUrls.map((u) => ({
    code: u.shortUrl?.split('/').pop() || u.shortUrl,
    Visits: u.totalVisits ?? 0,
    Remaining: u.remainingVisits ?? 0,
  }));

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">{firstName ? `Welcome back, ${firstName}` : 'Dashboard'}</h1>
          <p className="page-subtitle">Overview of your shortened links, redirects, and slot balance.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBuySlot}
            disabled={buyingSlot}
            aria-busy={buyingSlot}
          >
            {buyingSlot ? (
              <span className="spinner" aria-hidden="true" />
            ) : (
              <ShoppingBag size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            )}
            Buy slots
          </button>
          <Link to="/urls/create" className="btn btn-primary">
            <Plus size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Create short URL
          </Link>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : loading ? (
        <>
          <StatsSkeleton count={4} />
          <TableSkeleton rows={4} cols={5} />
        </>
      ) : (
        <>
          <div className="kpi-strip stagger-item" style={{ '--stagger-delay': '0ms' }}>
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="kpi-cell">
                <div className="kpi-label">
                  <span>{label}</span>
                  <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </div>
                <div className="kpi-value">{value.toLocaleString()}</div>
              </div>
            ))}
          </div>

          {chartData.length > 0 && (
            <section
              className="card mb-6 stagger-item"
              style={{ '--stagger-delay': '40ms' }}
              aria-labelledby="traffic-chart-heading"
            >
              <div className="section-header">
                <div>
                  <h2 id="traffic-chart-heading" className="section-title">
                    Link visits vs. remaining quota
                  </h2>
                  <p className="text-muted" style={{ fontSize: 'var(--text-12)', marginTop: 2 }}>
                    Live distribution across your 5 most recent links.
                  </p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="chart-legend" aria-hidden="true">
                    <span className="chart-legend-item">
                      <span className="chart-legend-dot" style={{ backgroundColor: '#2563eb' }} />
                      Visits
                    </span>
                    <span className="chart-legend-item">
                      <span className="chart-legend-dot" style={{ backgroundColor: '#10b981' }} />
                      Remaining
                    </span>
                  </div>
                  <Link to="/urls" className="btn btn-ghost btn-sm">
                    Manage links <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div style={{ width: '100%', height: 224 }} role="img" aria-label="Bar chart comparing link visits and remaining quota">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="code"
                      stroke="#cbd5e1"
                      tick={CHART_AXIS_TICK}
                      tickFormatter={(v) => (v && v.length > 12 ? `${v.slice(0, 11)}…` : v)}
                      tickLine={false}
                      axisLine={{ stroke: '#cbd5e1' }}
                    />
                    <YAxis
                      stroke="#cbd5e1"
                      width={40}
                      allowDecimals={false}
                      tick={CHART_AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<ChartTooltip labelPrefix="/" />} cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }} />
                    <Bar dataKey="Visits" name="Visits" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="Remaining" name="Remaining" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section
            className="card card-flush stagger-item"
            style={{ '--stagger-delay': '80ms' }}
            aria-labelledby="recent-links-heading"
          >
            <div className="card-header">
              <h2 id="recent-links-heading" className="section-title">
                Recent links
              </h2>
              <Link to="/urls" className="btn btn-ghost btn-sm">
                View all <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </Link>
            </div>

            {recentUrls.length === 0 ? (
              <EmptyState
                icon={Link2}
                title="No links created yet"
                description="Create your first short link to start tracking redirects and visit limits."
                action={
                  <Link to="/urls/create" className="btn btn-primary">
                    <Plus size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                    Create short URL
                  </Link>
                }
              />
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Short link</th>
                      <th>Destination</th>
                      <th>Status</th>
                      <th>Visits</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUrls.map((url) => {
                      const code = url.shortUrl?.split('/').pop();
                      const redirectHref = `${API_BASE_URL}/api/v1/urls/redirect/${code}`;
                      return (
                        <tr key={url.urlId}>
                          <td>
                            <div className="flex items-center gap-1">
                              <Link to={`/urls/${url.urlId}`} className="url-short-link">
                                {url.shortUrl}
                              </Link>
                              <CopyButton text={redirectHref} />
                            </div>
                          </td>
                          <td>
                            <span
                              title={url.longUrl}
                              style={{
                                display: 'block',
                                maxWidth: 280,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {url.longUrl}
                            </span>
                          </td>
                          <td>
                            <StatusBadge status={url.urlStatus} />
                          </td>
                          <td className="tabular-nums">{url.totalVisits?.toLocaleString()}</td>
                          <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                            {new Date(url.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
