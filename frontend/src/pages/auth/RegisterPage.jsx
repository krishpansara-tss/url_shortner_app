import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { BrandMark, PasswordStrength } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) errs.email = 'Email address is required';
    else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email)) {
      errs.email = 'Enter a valid email address';
    }
    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Minimum 6 characters required';
    return errs;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/v1/auth/register', formData);
      toast.success('Account created. Enter the verification code sent to your email.');
      navigate('/verify-email', { state: { email: formData.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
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
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Start managing short links with free starter slots.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full name
            </label>
            <div className="form-input-group has-prefix">
              <span className="form-input-prefix" aria-hidden="true">
                <User size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                id="register-name"
                className="form-input"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                value={formData.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'register-name-err' : undefined}
              />
            </div>
            {errors.name && (
              <p id="register-name-err" className="form-error" role="alert">
                <AlertCircle size={13} strokeWidth={ICON_STROKE} aria-hidden="true" />
                {errors.name}
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email address
            </label>
            <div className="form-input-group has-prefix">
              <span className="form-input-prefix" aria-hidden="true">
                <Mail size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                id="register-email"
                className="form-input"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-err' : undefined}
              />
            </div>
            {errors.email && (
              <p id="register-email-err" className="form-error" role="alert">
                <AlertCircle size={13} strokeWidth={ICON_STROKE} aria-hidden="true" />
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="form-input-group has-prefix has-suffix">
              <span className="form-input-prefix" aria-hidden="true">
                <Lock size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                id="register-password"
                className="form-input"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'register-password-err' : undefined}
              />
              <button
                type="button"
                className="form-input-suffix"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                ) : (
                  <Eye size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="register-password-err" className="form-error" role="alert">
                <AlertCircle size={13} strokeWidth={ICON_STROKE} aria-hidden="true" />
                {errors.password}
              </p>
            )}
            <PasswordStrength password={formData.password} />
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg mt-2" disabled={loading} aria-busy={loading}>
            {loading ? (
              <span className="spinner" aria-hidden="true" />
            ) : (
              <>
                Create account <ArrowRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-muted" style={{ fontSize: 'var(--text-14)' }}>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
