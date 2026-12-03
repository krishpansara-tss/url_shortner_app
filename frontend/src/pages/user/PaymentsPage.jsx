import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import { CopyButton, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from '../../components/ui';
import api from '../../config/api';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchPayments = useCallback(async (p = page) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/v1/payments?page=${p}&size=10`);
      setPayments(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load payment history.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchPayments(page);
  }, [fetchPayments, page]);

  return (
    <div className="animate-fade">
      <div className="page-header">
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">Billing history for custom aliases, visit renewals, and additional slots.</p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => fetchPayments(page)} />
      ) : loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : payments.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CreditCard}
            title="No payments recorded"
            description="Transactions for custom aliases, renewals, and extra URL slots appear here."
            action={
              <Link to="/urls/create" className="btn btn-primary">
                Create custom link
              </Link>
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
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.paymentId}>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        #{p.paymentId}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <span className="text-mono" style={{ fontSize: 'var(--text-12)' }}>
                            {p.transactionId ? `${p.transactionId.slice(0, 18)}...` : 'Pending'}
                          </span>
                          {p.transactionId && <CopyButton text={p.transactionId} label="Copy transaction ID" />}
                        </div>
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
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <Link
                          to={`/payments/${p.paymentId}`}
                          className={`btn btn-sm ${p.paymentStatus === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
                        >
                          {p.paymentStatus === 'PENDING' ? 'Pay now' : 'View'}
                        </Link>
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
    </div>
  );
}
