import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Eye, EyeOff, Lock, Mail, Plus, Save, Trash2, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ConfirmDialog, ErrorState, PasswordStrength, StatusBadge, TableSkeleton } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const tabs = [
  { id: 'info', label: 'Profile info', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
  { id: 'picture', label: 'Avatar', icon: Camera },
];

export default function ProfilePage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
  const [uploading, setUploading] = useState(false);
  const [confirmRemoveAvatar, setConfirmRemoveAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const fileRef = useRef();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/users/me');
      setProfile(res.data);
      setFormData({ name: res.data.name || '', email: res.data.email || '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load account profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/api/v1/users/me', formData);
      setProfile(res.data);
      setUser((prev) => ({ ...prev, name: res.data.name, email: res.data.email }));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await api.put('/api/v1/users/me/password', {
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password updated');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update password');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPicture = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const payload = new FormData();
    payload.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/api/v1/users/me/profile-picture', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((prev) => ({ ...prev, profilePicturePath: res.data.imageUrl }));
      setUser((prev) => ({ ...prev, profilePicturePath: res.data.imageUrl }));
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePicture = async () => {
    setRemovingAvatar(true);
    try {
      await api.delete('/api/v1/users/me/profile-picture');
      setProfile((prev) => ({ ...prev, profilePicturePath: null }));
      setUser((prev) => ({ ...prev, profilePicturePath: null }));
      setConfirmRemoveAvatar(false);
      toast.success('Avatar removed');
    } catch {
      toast.error('Unable to remove avatar');
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleBuySlots = async () => {
    try {
      const res = await api.post('/api/v1/payments', { paymentType: 'URL_SLOT_PURCHASE' });
      toast.success('Slot purchase initiated');
      navigate(`/payments/${res.data.paymentId}`, { state: { payment: res.data } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate slot purchase');
    }
  };

  if (loading) {
    return (
      <div className="animate-fade" style={{ maxWidth: 560 }}>
        <div className="page-header">
          <h1 className="page-title">Profile</h1>
        </div>
        <TableSkeleton rows={4} cols={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade" style={{ maxWidth: 560 }}>
        <div className="page-header">
          <h1 className="page-title">Profile</h1>
        </div>
        <ErrorState message={error} onRetry={fetchProfile} />
      </div>
    );
  }

  const isVerified = Boolean(profile?.verified ?? profile?.isVerified);

  return (
    <div className="animate-fade">
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account details, password, and avatar.</p>
      </div>

      <div className="card mb-6" style={{ maxWidth: 580 }}>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="avatar avatar-lg">
            {profile?.profilePicturePath ? (
              <img src={profile.profilePicturePath} alt={profile?.name || 'Profile'} />
            ) : (
              profile?.name?.charAt(0)?.toUpperCase() || 'U'
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 'var(--text-16)', fontWeight: 600 }}>{profile?.name}</div>
            <div className="text-muted" style={{ fontSize: 'var(--text-14)' }}>
              {profile?.email}
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <StatusBadge status={profile?.role} showDot={false} />
              <StatusBadge status={profile?.status} />
              <StatusBadge status={isVerified ? 'VERIFIED' : 'UNVERIFIED'} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 580 }}>
        <div className="tab-list" role="tablist" aria-label="Profile sections">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`tab-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'info' && (
          <div className="card" role="tabpanel">
            <h2 className="section-title mb-4">Account information</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label className="form-label" htmlFor="profile-name">
                  Full name
                </label>
                <div className="form-input-group has-prefix">
                  <span className="form-input-prefix" aria-hidden="true">
                    <User size={16} strokeWidth={ICON_STROKE} />
                  </span>
                  <input
                    id="profile-name"
                    className="form-input"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your name"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">
                  Email address
                </label>
                <div className="form-input-group has-prefix">
                  <span className="form-input-prefix" aria-hidden="true">
                    <Mail size={16} strokeWidth={ICON_STROKE} />
                  </span>
                  <input
                    id="profile-email"
                    className="form-input"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-slots">
                  Remaining URL slots
                </label>
                <div className="flex gap-2">
                  <input
                    id="profile-slots"
                    className="form-input tabular-nums"
                    value={profile?.remainingUrlSlots ?? '—'}
                    disabled
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleBuySlots}>
                    <Plus size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                    Buy slots
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving} aria-busy={saving}>
                {saving ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <>
                    <Save size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Save changes
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="card" role="tabpanel">
            <h2 className="section-title mb-4">Change password</h2>
            <form onSubmit={handleChangePassword}>
              {[
                { key: 'currentPassword', label: 'Current password', show: 'current', ac: 'current-password' },
                { key: 'newPassword', label: 'New password', show: 'new', ac: 'new-password' },
                { key: 'confirmPassword', label: 'Confirm new password', show: 'confirm', ac: 'new-password' },
              ].map(({ key, label, show, ac }) => (
                <div className="form-group" key={key}>
                  <label className="form-label" htmlFor={`pwd-${key}`}>
                    {label}
                  </label>
                  <div className="form-input-group has-prefix has-suffix">
                    <span className="form-input-prefix" aria-hidden="true">
                      <Lock size={16} strokeWidth={ICON_STROKE} />
                    </span>
                    <input
                      id={`pwd-${key}`}
                      className="form-input"
                      type={showPwd[show] ? 'text' : 'password'}
                      autoComplete={ac}
                      placeholder="Enter password"
                      value={passwordData[key]}
                      onChange={(e) => setPasswordData((p) => ({ ...p, [key]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="form-input-suffix"
                      onClick={() => setShowPwd((p) => ({ ...p, [show]: !p[show] }))}
                      aria-label={showPwd[show] ? `Hide ${label}` : `Show ${label}`}
                    >
                      {showPwd[show] ? (
                        <EyeOff size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                      ) : (
                        <Eye size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {key === 'newPassword' && <PasswordStrength password={passwordData.newPassword} />}
                </div>
              ))}

              <button type="submit" className="btn btn-primary" disabled={saving} aria-busy={saving}>
                {saving ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <>
                    <Lock size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Update password
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'picture' && (
          <div className="card" role="tabpanel">
            <h2 className="section-title mb-4">Avatar</h2>
            <div className="flex items-center gap-4 mb-6">
              <div className="avatar avatar-xl">
                {profile?.profilePicturePath ? (
                  <img src={profile.profilePicturePath} alt={profile?.name || 'Avatar'} />
                ) : (
                  profile?.name?.charAt(0)?.toUpperCase() || 'U'
                )}
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-14)', fontWeight: 500 }}>Profile image</div>
                <p className="form-hint mt-2">Supports JPG, PNG, GIF, or WebP up to 5 MB.</p>
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUploadPicture}
              style={{ display: 'none' }}
              aria-label="Choose profile image"
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                aria-busy={uploading}
              >
                {uploading ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <>
                    <Camera size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Upload image
                  </>
                )}
              </button>
              {profile?.profilePicturePath && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setConfirmRemoveAvatar(true)}
                  aria-label="Remove profile image"
                >
                  <Trash2 size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Remove
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemoveAvatar}
        onClose={() => setConfirmRemoveAvatar(false)}
        onConfirm={handleDeletePicture}
        title="Remove avatar"
        description="Remove your current profile image? Your account initials will be shown instead."
        confirmLabel="Remove"
        destructive
        loading={removingAvatar}
      />
    </div>
  );
}
