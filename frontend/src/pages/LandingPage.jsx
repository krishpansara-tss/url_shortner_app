import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CreditCard,
  Link2,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark, StatusBadge, ThemeToggle } from '../components/ui';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const capabilities = [
  {
    icon: Zap,
    title: 'Fast redirects',
    desc: 'Generate compact links backed by direct database lookup and predictable HTTP 302 routing.',
  },
  {
    icon: Tag,
    title: 'Custom slugs',
    desc: 'Reserve readable aliases for campaigns, documentation, or shared resources.',
  },
  {
    icon: BarChart3,
    title: 'Visit quotas and counts',
    desc: 'Monitor total redirects, remaining visit limits, and expiration dates for every link.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified accounts',
    desc: 'Email OTP verification, JWT session protection, and per-client request rate limiting.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Lifecycle control',
    desc: 'Activate links, renew expired visit quotas, or retire routes from one place.',
  },
  {
    icon: CreditCard,
    title: 'Transparent billing',
    desc: 'Pay per custom alias, visit renewal, or extra URL slot with complete transaction logs.',
  },
];

const sampleLinks = [
  { short: 'ls.io/q4-report', target: 'docs.company.internal/reports/2026/q4-financial-summary', visits: '142 / 150', status: 'ACTIVE' },
  { short: 'ls.io/api-guide', target: 'developer.company.com/v2/authentication/oauth-guide', visits: '48 / 600', status: 'ACTIVE' },
  { short: 'ls.io/launch-beta', target: 'app.company.com/onboarding?ref=partner-preview', visits: '150 / 150', status: 'EXPIRED' },
];

export default function LandingPage() {
  const [url, setUrl] = useState('');
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleShorten = (e) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.error('Enter a URL to shorten');
      return;
    }
    if (isAuthenticated) {
      navigate('/urls/create', { state: { prefill: url.trim() } });
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="brand-link">
            <BrandMark />
            <span>LinkSnap</span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary">
                Open workspace <ArrowRight size={16} strokeWidth={ICON_STROKE} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get started <ArrowRight size={16} strokeWidth={ICON_STROKE} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div>
            <p className="hero-kicker">URL shortening &amp; link lifecycle management</p>
            <h1 className="hero-headline">
              Short links that stay <em>readable</em> and under control.
            </h1>
            <p className="hero-lead">
              Shorten long destinations, reserve custom aliases, track visit limits, and manage
              expiration from a single workspace.
            </p>

            <form onSubmit={handleShorten} className="hero-form" aria-label="Shorten a URL">
              <span className="text-muted" style={{ paddingLeft: 10, display: 'flex' }} aria-hidden="true">
                <Link2 size={16} strokeWidth={ICON_STROKE} />
              </span>
              <input
                className="hero-form-input"
                type="text"
                aria-label="Destination URL"
                placeholder="Paste a long URL (e.g. https://example.com/docs)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Shorten <ArrowRight size={16} strokeWidth={ICON_STROKE} />
              </button>
            </form>

            <p className="mt-2" style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)' }}>
              Includes free URL quota on registration. No card required for standard links.
            </p>
          </div>

          <div className="hero-preview" aria-label="Workspace link preview">
            <div className="hero-preview-bar">
              <span>links / active workspace</span>
              <span>3 routes</span>
            </div>
            {sampleLinks.map((item) => (
              <div key={item.short} className="hero-preview-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="text-mono text-accent" style={{ fontSize: 'var(--text-14)', fontWeight: 500 }}>
                    {item.short}
                  </div>
                  <div
                    className="text-muted"
                    style={{
                      fontSize: 'var(--text-12)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginTop: 2,
                    }}
                  >
                    {item.target}
                  </div>
                </div>
                <div className="flex items-center gap-3" style={{ flexShrink: 0 }}>
                  <span className="tabular-nums text-muted" style={{ fontSize: 'var(--text-12)' }}>
                    {item.visits}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-capabilities" aria-labelledby="capabilities-heading">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2
                id="capabilities-heading"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-32)',
                  fontWeight: 400,
                  letterSpacing: '-0.02em',
                }}
              >
                Built for dependable routing
              </h2>
              <p className="text-muted mt-2" style={{ maxWidth: '56ch' }}>
                Every link ships with predictable visit quotas, explicit statuses, and clear auditability.
              </p>
            </div>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-secondary">
                Create account <ArrowRight size={16} strokeWidth={ICON_STROKE} />
              </Link>
            )}
          </div>

          <div className="capabilities-grid">
            {capabilities.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="capability-item">
                <h3 className="capability-title">
                  <Icon size={16} strokeWidth={ICON_STROKE} className="text-accent" />
                  <span>{title}</span>
                </h3>
                <p className="capability-desc">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span>LinkSnap · 2026</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
            <Link to="/register" className="auth-link">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
