import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, CreditCard, Eye, RefreshCw, Search, TrendingUp } from 'lucide-react';
import { CopyButton, EmptyState, ErrorState, Modal, Pagination, StatsSkeleton, StatusBadge, TableSkeleton } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;
const STATUS_OPTIONS = ['ALL', 'PENDING', 'SUCCESS', 'CANCELLED', 'FAILED'];

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/api/v1/admin/payments/stats');
      setStats(res.data);
    } catch {
      // stats optional
    }
  }, []);

  const fetchPayments = useCallback(async (p = page, status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      let url = `/api/v1/admin/payments?page=${p}&size=10`;
      if (status && status !== 'ALL') {
        url += `&status=${status}`;
      }
      const res = await api.get(url);
      setPayments(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load payment transactions.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchPayments(page, statusFilter);
  }, [fetchPayments, page, statusFilter]);

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    setPage(0);
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? payments.filter(
      (p) =>
        p.transactionId?.toLowerCase().includes(q) ||
        p.paymentId?.toString().includes(q) ||
        p.userId?.toString().includes(q) ||
        p.paymentType?.toLowerCase().includes(q)
    )
    : payments;

  const statItems = stats
    ? [
      {
        label: 'Total revenue',
        value: `₹${Number(stats.totalRevenue || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        icon: TrendingUp,
      },
      { label: 'Transactions', value: stats.totalPayments ?? 0, icon: CreditCard },
      { label: 'Successful', value: stats.successfulPayments ?? 0, icon: CheckCircle2 },
      { label: 'Pending', value: stats.pendingPayments ?? 0, icon: Clock },
    ]
    : [];

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">Monitor revenue and audit every payment attempt across users.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            fetchStats();
            fetchPayments(page, statusFilter);
            toast.success('Refreshed transactions');
          }}
        >
          <RefreshCw size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Refresh
        </button>
      </div>

      {stats ? (
        <div className="kpi-strip stagger-item" style={{ '--stagger-delay': '0ms' }}>
          {statItems.map(({ label, value, icon: Icon }) => (
            <div key={label} className="kpi-cell">
              <div className="kpi-label">
                <span>{label}</span>
                <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </div>
              <div className="kpi-value">{value}</div>
            </div>
          ))}
        </div>
      ) : loading ? (
        <StatsSkeleton count={4} />
      ) : null}

      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Filter transactions by status">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleFilterChange(status)}
              aria-pressed={statusFilter === status}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="search-bar">
          <Search size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <input
            aria-label="Search transactions"
            placeholder="Search TXN, ID, or user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => fetchPayments(page, statusFilter)} />
      ) : loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CreditCard}
            title="No transactions found"
            description={
              statusFilter !== 'ALL'
                ? `No records match status "${statusFilter}".`
                : 'No payment transactions have been created yet.'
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
                    <th>Transaction ID</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>User</th>
                    <th>URL</th>
                    <th>Created</th>
                    <th>Completed</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.paymentId}>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        #{p.paymentId}
                      </td>
                      <td className="text-mono" style={{ fontSize: 'var(--text-12)' }}>
                        {p.transactionId ? `${p.transactionId.slice(0, 18)}...` : <span className="text-muted">Pending</span>}
                      </td>
                      <td style={{ color: 'var(--color-primary)' }}>
                        {p.paymentType?.replace(/_/g, ' ')}
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                        ₹{p.amount?.toFixed(2)}
                      </td>
                      <td>
                        <StatusBadge status={p.paymentStatus} />
                      </td>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        #{p.userId}
                      </td>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        {p.urlId ? `#${p.urlId}` : '—'}
                      </td>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        {p.completedAt ? new Date(p.completedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedPayment(p)}
                        >
                          <Eye size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title={selectedPayment ? `Transaction #${selectedPayment.paymentId}` : ''}
        maxWidth={480}
      >
        {selectedPayment && (
          <div>
            <div
              className="flex items-center justify-between mb-4"
              style={{
                padding: 'var(--space-4)',
                background: 'var(--color-elevated)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div>
                <div style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>Amount</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-24)', fontWeight: 600 }}>
                  ₹{selectedPayment.amount?.toFixed(2)}
                </div>
              </div>
              <StatusBadge status={selectedPayment.paymentStatus} />
            </div>

            <div>
              <div className="info-row">
                <span className="info-label">Payment ID</span>
                <span className="info-value tabular-nums">#{selectedPayment.paymentId}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Transaction ID</span>
                <span className="info-value flex items-center gap-1" style={{ justifyContent: 'flex-end' }}>
                  <span className="text-mono" style={{ fontSize: 'var(--text-12)' }}>
                    {selectedPayment.transactionId || 'Pending'}
                  </span>
                  {selectedPayment.transactionId && (
                    <CopyButton text={selectedPayment.transactionId} label="Copy transaction ID" />
                  )}
                </span>
              </div>
              {[
                { label: 'Type', value: selectedPayment.paymentType?.replace(/_/g, ' ') },
                { label: 'User ID', value: `#${selectedPayment.userId}` },
                { label: 'URL ID', value: selectedPayment.urlId ? `#${selectedPayment.urlId}` : 'Account quota' },
                {
                  label: 'Created',
                  value: selectedPayment.createdAt ? new Date(selectedPayment.createdAt).toLocaleString() : '—',
                },
                {
                  label: 'Completed',
                  value: selectedPayment.completedAt ? new Date(selectedPayment.completedAt).toLocaleString() : '—',
                },
              ].map((item) => (
                <div key={item.label} className="info-row">
                  <span className="info-label">{item.label}</span>
                  <span className="info-value tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => setSelectedPayment(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
