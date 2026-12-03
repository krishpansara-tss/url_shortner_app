import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { BrandMark, PasswordStrength } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Enter your email address');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/auth/forgot-password', { email });
      toast.success('Reset code sent to your email');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send reset code');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Enter the verification code');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/auth/reset-password', { email, otpCode: otp, newPassword });
      toast.success('Password updated. Sign in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="brand-link">
          <BrandMark />
          <span>LinkSnap</span>
        </Link>
        <Link to="/login" className="btn btn-ghost btn-sm">
          Sign in
        </Link>
      </header>

      <main className="auth-card">
        <div className="auth-header">
          <div className="mb-4 text-accent" aria-hidden="true">
            <KeyRound size={24} strokeWidth={ICON_STROKE} />
          </div>
          <h1 className="auth-title">{step === 1 ? 'Reset password' : 'Set new password'}</h1>
          <p className="auth-subtitle">
            {step === 1
              ? 'Enter your account email to receive a reset code.'
              : `Enter the code sent to ${email} along with your new password.`}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label className="form-label" htmlFor="forgot-email">
                Email address
              </label>
              <div className="form-input-group has-prefix">
                <span className="form-input-prefix" aria-hidden="true">
                  <Mail size={16} strokeWidth={ICON_STROKE} />
                </span>
                <input
                  id="forgot-email"
                  className="form-input"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg mt-2" disabled={loading} aria-busy={loading}>
              {loading ? <span className="spinner" aria-hidden="true" /> : 'Send reset code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-otp">
                Reset code
              </label>
              <input
                id="reset-otp"
                className="form-input text-mono"
                autoComplete="one-time-code"
                placeholder="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reset-password">
                New password
              </label>
              <div className="form-input-group has-prefix has-suffix">
                <span className="form-input-prefix" aria-hidden="true">
                  <Lock size={16} strokeWidth={ICON_STROKE} />
                </span>
                <input
                  id="reset-password"
                  className="form-input"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="form-input-suffix"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? (
                    <EyeOff size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  ) : (
                    <Eye size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  )}
                </button>
              </div>
              <PasswordStrength password={newPassword} />
            </div>

            <div className="flex gap-2 mt-2">
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => setStep(1)}>
                <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Back
              </button>
              <button type="submit" className="btn btn-primary btn-lg flex-1" disabled={loading} aria-busy={loading}>
                {loading ? <span className="spinner" aria-hidden="true" /> : 'Update password'}
              </button>
            </div>
          </form>
        )}

        <div className="text-center mt-6">
          <Link to="/login" className="btn btn-ghost btn-sm">
            <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </main>
    </div>
  );
}
