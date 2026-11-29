import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandMark, ThemeToggle } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.email.trim()) errs.email = 'Email address is required';
    if (!formData.password) errs.password = 'Password is required';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/v1/auth/login', formData);
      login(res.data);
      toast.success(`Signed in as ${res.data.name}`);
      if (!res.data.verified) {
        navigate('/verify-email', { state: { email: formData.email } });
      } else if (res.data.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-topbar">
        <Link to="/" className="brand-link">
          <BrandMark />
          <span>LinkSnap</span>
        </Link>
        <ThemeToggle />
      </div>

      <main className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Enter your credentials to open your workspace.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>
            <div className="form-input-group has-prefix">
              <span className="form-input-prefix" aria-hidden="true">
                <Mail size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                id="login-email"
                className="form-input"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
              />
            </div>
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <Link to="/forgot-password" className="auth-link" style={{ fontSize: 'var(--text-12)' }}>
                Forgot password?
              </Link>
            </div>
            <div className="form-input-group has-prefix has-suffix">
              <span className="form-input-prefix" aria-hidden="true">
                <Lock size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                id="login-password"
                className="form-input"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                className="form-input-suffix"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} strokeWidth={ICON_STROKE} /> : <Eye size={16} strokeWidth={ICON_STROKE} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg mt-2" disabled={loading}>
            {loading ? (
              <span className="spinner" aria-hidden="true" />
            ) : (
              <>
                Sign in <ArrowRight size={16} strokeWidth={ICON_STROKE} />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-muted" style={{ fontSize: 'var(--text-14)' }}>
          Need an account?{' '}
          <Link to="/register" className="auth-link">
            Create one
          </Link>
        </p>
      </main>
    </div>
  );
}
