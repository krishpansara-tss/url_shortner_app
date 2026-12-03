import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit, Search, UserCheck, Users, UserX, XCircle } from 'lucide-react';
import { ConfirmDialog, EmptyState, ErrorState, Modal, PasswordStrength, StatusBadge, TableSkeleton } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/admin/users');
      setUsers(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load system users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/v1/admin/users/delete/${deleteTarget.userId}`);
      toast.success('User deactivated');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to deactivate user');
    } finally {
      setDeleting(false);
    }
  };

  const handleActivate = async (id) => {
    try {
      await api.patch(`/api/v1/admin/users/active/${id}`);
      toast.success('User activated');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to activate user');
    }
  };

  const openEdit = (user) => {
    setEditUser(user);
    setEditForm({ name: user.name, email: user.email, password: '' });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: editForm.name, email: editForm.email };
      if (editForm.password && editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }
      await api.put(`/api/v1/admin/users/${editUser.userId}`, payload);
      toast.success('User updated');
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update user');
    } finally {
      setSaving(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? users.filter((u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
    : users;

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage users</h1>
          <p className="page-subtitle tabular-nums">{users.length} registered accounts in the system.</p>
        </div>
        <div className="search-bar">
          <Search size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <input
            aria-label="Search users by name or email"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title="No users match your search"
            description={search ? `No users found matching "${search}".` : 'No users exist yet.'}
          />
        </div>
      ) : (
        <div className="card card-flush">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Verified</th>
                  <th>Slots</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isVerified = Boolean(u.isVerified ?? u.verified);
                  return (
                    <tr key={u.userId}>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        #{u.userId}
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="avatar avatar-sm">
                            {u.profilePicturePath ? (
                              <img src={u.profilePicturePath} alt={u.name} />
                            ) : (
                              u.name?.charAt(0)?.toUpperCase() || 'U'
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, color: 'var(--color-primary)' }}>{u.name}</div>
                            <div className="text-muted" style={{ fontSize: 'var(--text-12)' }}>
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={u.role} showDot={false} />
                      </td>
                      <td>
                        <StatusBadge status={u.status} />
                      </td>
                      <td>
                        {isVerified ? (
                          <span className="flex items-center gap-1 text-success" style={{ fontSize: 'var(--text-12)' }}>
                            <CheckCircle2 size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-muted" style={{ fontSize: 'var(--text-12)' }}>
                            <XCircle size={14} strokeWidth={ICON_STROKE} aria-hidden="true" /> Unverified
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums">{u.remainingUrlSlots ?? '—'}</td>
                      <td className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className="btn btn-secondary btn-icon-sm"
                            onClick={() => openEdit(u)}
                            title="Edit user"
                            aria-label={`Edit ${u.name}`}
                          >
                            <Edit size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                          </button>
                          {u.status === 'INACTIVE' ? (
                            <button
                              type="button"
                              className="btn btn-success btn-icon-sm"
                              onClick={() => handleActivate(u.userId)}
                              title="Activate user"
                              aria-label={`Activate ${u.name}`}
                            >
                              <UserCheck size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-danger btn-icon-sm"
                              onClick={() => setDeleteTarget(u)}
                              title="Deactivate user"
                              aria-label={`Deactivate ${u.name}`}
                            >
                              <UserX size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={Boolean(editUser)} onClose={() => setEditUser(null)} title="Edit user">
        {editUser && (
          <form onSubmit={handleEdit}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-user-name">
                Full name
              </label>
              <input
                id="edit-user-name"
                className="form-input"
                value={editForm.name}
                onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-user-email">
                Email address
              </label>
              <input
                id="edit-user-email"
                className="form-input"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-user-password">
                New password (optional)
              </label>
              <input
                id="edit-user-password"
                className="form-input"
                type="password"
                autoComplete="new-password"
                placeholder="Leave blank to keep existing password"
                value={editForm.password}
                onChange={(e) => setEditForm((p) => ({ ...p, password: e.target.value }))}
              />
              <PasswordStrength password={editForm.password} />
            </div>
            <div className="flex gap-2 mt-4" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditUser(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving} aria-busy={saving}>
                {saving ? <span className="spinner" aria-hidden="true" /> : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Deactivate user"
        description={`Deactivate account "${deleteTarget?.email}"? They will no longer be able to sign in.`}
        confirmLabel="Deactivate user"
        destructive
        loading={deleting}
      />
    </div>
  );
}
