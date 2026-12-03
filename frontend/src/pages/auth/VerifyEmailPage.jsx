import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { BrandMark } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function VerifyEmailPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const refs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) refs.current[index + 1]?.focus();
    if (!value && index > 0) refs.current[index - 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      refs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      toast.error('Enter the 6-digit verification code');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/auth/verify-email', { email, otpCode: code });
      toast.success('Email verified. You can now sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid verification code');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.post('/api/v1/auth/resend-verification-otp', { email });
      toast.success('A new verification code has been sent');
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to resend code');
    } finally {
      setResending(false);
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
            <MailCheck size={24} strokeWidth={ICON_STROKE} />
          </div>
          <h1 className="auth-title">Verify email</h1>
          <p className="auth-subtitle">
            Enter the 6-digit code sent to{' '}
            <strong style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
              {email || 'your email address'}
            </strong>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!location.state?.email && (
            <div className="form-group">
              <label className="form-label" htmlFor="verify-email-input">
                Email address
              </label>
              <input
                id="verify-email-input"
                className="form-input"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <span className="form-label" id="otp-group-label">
              Verification code
            </span>
            <div className="otp-input-group" onPaste={handlePaste} role="group" aria-labelledby="otp-group-label">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  className="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Verification digit ${i + 1} of 6`}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value.replace(/\D/, ''))}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg mt-2"
            disabled={loading || otp.join('').length < 6}
            aria-busy={loading}
          >
            {loading ? <span className="spinner" aria-hidden="true" /> : 'Verify email'}
          </button>
        </form>

        <div
          className="text-center mt-6"
          aria-live="polite"
          style={{ fontSize: 'var(--text-14)', color: 'var(--color-muted)' }}
        >
          Did not receive the code?{' '}
          {countdown > 0 ? (
            <span className="tabular-nums">Resend in {countdown}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="auth-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {resending ? 'Sending...' : 'Resend code'}
            </button>
          )}
        </div>

        <div className="text-center mt-4">
          <Link to="/login" className="btn btn-ghost btn-sm">
            <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </main>
    </div>
  );
}
