import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CreditCard, Link2, TrendingUp, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip, EmptyState, ErrorState, StatsSkeleton, StatusBadge, TableSkeleton } from '../../components/ui';
import api from '../../config/api';

const ICON_STROKE = 1.75;
const CHART_AXIS_TICK = { fill: '#334155', fontSize: 12, fontWeight: 500 };

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([]);
  const [urls, setUrls] = useState([]);
  const [config, setConfig] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, urlsRes, configRes, statsRes] = await Promise.all([
        api.get('/api/v1/admin/users'),
        api.get('/api/v1/admin/urls?page=0&size=5'),
        api.get('/api/v1/admin/system-config'),
        api.get('/api/v1/admin/payments/stats').catch(() => ({ data: null })),
      ]);
      setUsers(usersRes.data || []);
      setUrls(urlsRes.data.content || []);
      setConfig(configRes.data);
      if (statsRes?.data) setPaymentStats(statsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load administration overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'ACTIVE').length;
  const totalUrls = urls.length;

  const stats = [
    {
      label: 'Total revenue',
      value: `₹${Number(paymentStats?.totalRevenue || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: TrendingUp,
      link: '/admin/payments',
    },
    { label: 'Transactions', value: paymentStats?.totalPayments ?? 0, icon: CreditCard, link: '/admin/payments' },
    { label: 'Total users', value: totalUsers, icon: Users, link: '/admin/users' },
    { label: 'Active users', value: activeUsers, icon: Activity, link: '/admin/users' },
    { label: 'Recent URLs', value: totalUrls, icon: Link2, link: '/admin/urls' },
  ];

  const paymentBreakdown = paymentStats
    ? [
        { status: 'Success', count: paymentStats.successfulPayments ?? 0, color: '#16a34a' },
        { status: 'Pending', count: paymentStats.pendingPayments ?? 0, color: '#d97706' },
        { status: 'Cancelled', count: paymentStats.cancelledPayments ?? 0, color: '#64748b' },
        { status: 'Failed', count: paymentStats.failedPayments ?? 0, color: '#dc2626' },
      ]
    : [];

  const topUrlTraffic = urls.map((u) => ({
    code: u.shortUrl?.split('/').pop() || u.shortUrl,
    visits: u.totalVisits ?? 0,
  }));

  return (
    <div className="animate-fade">
      <div className="page-header">
        <h1 className="page-title">Admin overview</h1>
        <p className="page-subtitle">System-wide revenue, user activity, URL health, and configuration.</p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchOverview} />
      ) : loading ? (
        <>
          <StatsSkeleton count={5} />
          <TableSkeleton rows={4} cols={5} />
        </>
      ) : (
        <>
          <div className="kpi-strip stagger-item" style={{ '--stagger-delay': '0ms' }}>
            {stats.map(({ label, value, icon: Icon, link }) => (
              <Link key={label} to={link} className="kpi-cell">
                <div className="kpi-label">
                  <span>{label}</span>
                  <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </div>
                <div className="kpi-value">{value}</div>
              </Link>
            ))}
          </div>

          <div className="grid-2 mb-6 stagger-item" style={{ '--stagger-delay': '40ms' }}>
            <section className="card" aria-labelledby="payment-chart-heading">
              <div className="section-header">
                <h2 id="payment-chart-heading" className="section-title">
                  Transaction outcomes
                </h2>
                <Link to="/admin/payments" className="btn btn-ghost btn-sm">
                  Details <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </Link>
              </div>
              {paymentBreakdown.length === 0 ? (
                <EmptyState icon={CreditCard} title="No payment data" description="Payment outcome counts appear once transactions exist." />
              ) : (
                <>
                  <div className="chart-legend mb-2" aria-hidden="true">
                    {paymentBreakdown.map((item) => (
                      <span key={item.status} className="chart-legend-item">
                        <span className="chart-legend-dot" style={{ backgroundColor: item.color }} />
                        {item.status}
                      </span>
                    ))}
                  </div>
                  <div style={{ width: '100%', height: 190 }} role="img" aria-label="Payment counts grouped by status">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={paymentBreakdown} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="status"
                          stroke="#cbd5e1"
                          tick={CHART_AXIS_TICK}
                          tickLine={false}
                          axisLine={{ stroke: '#cbd5e1' }}
                        />
                        <YAxis
                          stroke="#cbd5e1"
                          width={36}
                          allowDecimals={false}
                          domain={[0, (max) => Math.max(max || 0, 4)]}
                          tick={CHART_AXIS_TICK}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }} />
                        <Bar dataKey="count" name="Transactions" radius={[4, 4, 0, 0]} maxBarSize={40}>
                          {paymentBreakdown.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </section>

            <section className="card" aria-labelledby="url-chart-heading">
              <div className="section-header">
                <h2 id="url-chart-heading" className="section-title">
                  Recent link traffic
                </h2>
                <Link to="/admin/urls" className="btn btn-ghost btn-sm">
                  Moderate <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </Link>
              </div>
              {topUrlTraffic.length === 0 ? (
                <EmptyState icon={Link2} title="No URL traffic yet" description="Shortened URL visit counts appear here once links are created." />
              ) : (
                <>
                  <div className="chart-legend mb-2" aria-hidden="true">
                    <span className="chart-legend-item">
                      <span className="chart-legend-dot" style={{ backgroundColor: '#2563eb' }} />
                      Total visits
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 190 }} role="img" aria-label="Total visits for recent platform URLs">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topUrlTraffic} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="code"
                          stroke="#cbd5e1"
                          tick={CHART_AXIS_TICK}
                          tickFormatter={(v) => (v && v.length > 10 ? `${v.slice(0, 9)}…` : v)}
                          tickLine={false}
                          axisLine={{ stroke: '#cbd5e1' }}
                        />
                        <YAxis
                          stroke="#cbd5e1"
                          width={36}
                          allowDecimals={false}
                          domain={[0, (max) => Math.max(max || 0, 4)]}
                          tick={CHART_AXIS_TICK}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip labelPrefix="/" />} cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }} />
                        <Bar dataKey="visits" name="Visits" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </section>
          </div>

          <div className="grid-2 mb-6 stagger-item" style={{ '--stagger-delay': '80ms' }}>
            <section className="card" aria-labelledby="recent-users-heading">
              <div className="section-header">
                <h2 id="recent-users-heading" className="section-title">
                  Recent users
                </h2>
                <Link to="/admin/users" className="btn btn-ghost btn-sm">
                  View all <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </Link>
              </div>
              <div>
                {users.slice(0, 5).map((u) => (
                  <div key={u.userId} className="info-row">
                    <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                      <div className="avatar avatar-sm">
                        {u.profilePicturePath ? (
                          <img src={u.profilePicturePath} alt={u.name} />
                        ) : (
                          u.name?.charAt(0)?.toUpperCase() || 'U'
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 'var(--text-14)', fontWeight: 500, color: 'var(--color-primary)' }}>
                          {u.name}
                        </div>
                        <div
                          className="text-muted"
                          style={{
                            fontSize: 'var(--text-12)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {u.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
                      <StatusBadge status={u.status} />
                      <StatusBadge status={u.role} showDot={false} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card" aria-labelledby="system-config-heading">
              <div className="section-header">
                <h2 id="system-config-heading" className="section-title">
                  System parameters
                </h2>
                <Link to="/admin/system-config" className="btn btn-ghost btn-sm">
                  Configure <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </Link>
              </div>
              {config && (
                <div>
                  {[
                    { label: 'Max visits per free URL', value: config.maxVisitsPerFreeUrl },
                    { label: 'Free URL quota per user', value: config.freeUrlQuotaPerUser },
                    { label: 'Renewal fee', value: `₹${config.renewalFee}` },
                    { label: 'Renewal visits granted', value: config.renewalVisitsGranted },
                    { label: 'Price per additional slot', value: `₹${config.pricePerAdditionalSlot}` },
                  ].map((item) => (
                    <div key={item.label} className="info-row">
                      <span className="info-label">{item.label}</span>
                      <span className="info-value tabular-nums">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="card card-flush" aria-labelledby="admin-recent-urls-heading">
            <div className="card-header">
              <h2 id="admin-recent-urls-heading" className="section-title">
                Recent URLs
              </h2>
              <Link to="/admin/urls" className="btn btn-ghost btn-sm">
                View all <ArrowRight size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </Link>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Short link</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Visits</th>
                    <th>User</th>
                  </tr>
                </thead>
                <tbody>
                  {urls.map((url) => (
                    <tr key={url.urlId}>
                      <td>
                        <span className="text-mono text-accent" style={{ fontSize: 'var(--text-14)' }}>
                          {url.shortUrl}
                        </span>
                      </td>
                      <td>
                        <span
                          title={url.longUrl}
                          style={{
                            display: 'block',
                            maxWidth: 260,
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
                        #{url.userId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
