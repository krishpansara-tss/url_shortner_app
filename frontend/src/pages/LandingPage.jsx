import { useRef, useState } from 'react';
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
import { BrandMark, StatusBadge } from '../components/ui';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const capabilities = [
  {
    icon: Zap,
    title: 'Fast redirects',
    desc: 'Generate compact links backed by direct lookup and HTTP 302 routing.',
  },
  {
    icon: Tag,
    title: 'Custom slugs',
    desc: 'Reserve readable aliases for campaigns, documentation, or shared resources.',
  },
  {
    icon: BarChart3,
    title: 'Visit quotas and counts',
    desc: 'Monitor total redirects, remaining visit caps, and link expiration dates.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified accounts',
    desc: 'Email OTP verification, JWT session protection, and per-IP request rate limiting.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Lifecycle control',
    desc: 'Activate links, renew exhausted visit quotas, or retire routes cleanly.',
  },
  {
    icon: CreditCard,
    title: 'Transparent billing',
    desc: 'Pay per custom alias, visit renewal, or extra slot with full transaction history.',
  },
];

const previewTabs = {
  routing: [
    { short: 'ls.io/q4-report', target: 'docs.company.internal/reports/q4-summary', meta: '142 / 150 visits', status: 'ACTIVE' },
    { short: 'ls.io/api-guide', target: 'developer.company.com/v2/oauth-guide', meta: '48 / 600 visits', status: 'ACTIVE' },
    { short: 'ls.io/launch-beta', target: 'app.company.com/onboarding?ref=preview', meta: '150 / 150 visits', status: 'EXPIRED' },
  ],
  aliases: [
    { short: 'ls.io/spring-offer', target: 'store.company.com/campaigns/spring-release', meta: 'Custom alias', status: 'ACTIVE' },
    { short: 'ls.io/viva-demo', target: 'slides.company.com/mca-final-presentation', meta: 'Reserved slug', status: 'PENDING' },
    { short: 'ls.io/docs-v3', target: 'docs.company.com/migration/version-3', meta: 'Branded route', status: 'ACTIVE' },
  ],
  billing: [
    { short: 'CUSTOM ALIAS', target: 'TXN-8f31c9a0-41d2-4f9e-b17a', meta: '₹100.00', status: 'SUCCESS' },
    { short: 'URL RENEWAL', target: 'TXN-5e0142a4-90bc-4a77-831e (+500 visits)', meta: '₹50.00', status: 'SUCCESS' },
    { short: 'SLOT PURCHASE', target: 'Additional starter slot quota (+1 slot)', meta: '₹20.00', status: 'PENDING' },
  ],
};

export default function LandingPage() {
  const [url, setUrl] = useState('');
  const [activePreview, setActivePreview] = useState('routing');
  const cardRef = useRef(null);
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

  const handlePointerMove = (e) => {
    if (!cardRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (x * 7).toFixed(2);
    const rotateX = (-y * 6).toFixed(2);
    cardRef.current.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
  };

  const rows = previewTabs[activePreview];

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="brand-link">
            <BrandMark />
            <span>LinkSnap</span>
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary">
                Open workspace <ArrowRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get started <ArrowRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="stagger-item" style={{ '--stagger-delay': '0ms' }}>
            <span className="hero-kicker">URL shortening and lifecycle tracking</span>
            <h1 className="hero-headline">
              Short links built to measure and control.
            </h1>
            <p className="hero-lead">
              Create clean redirects, reserve custom aliases, track visit limits in real time, and
              manage link renewals from one focused workspace.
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
                Shorten <ArrowRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </button>
            </form>

            <p className="mt-2 text-muted" style={{ fontSize: 'var(--text-12)' }}>
              Free starter slots included on signup. Standard links require no card.
            </p>
          </div>

          <div className="spatial-stage stagger-item" style={{ '--stagger-delay': '60ms' }}>
            <div
              ref={cardRef}
              className="spatial-card"
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              aria-label="Interactive workspace preview"
            >
              <div className="spatial-card-bar">
                <span className="text-mono text-muted" style={{ fontSize: 'var(--text-12)' }}>
                  workspace / preview
                </span>
                <div className="flex items-center gap-1" role="tablist" aria-label="Preview views">
                  {[
                    { id: 'routing', label: 'Routing' },
                    { id: 'aliases', label: 'Aliases' },
                    { id: 'billing', label: 'Billing' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activePreview === tab.id}
                      className={`spatial-tab-pill ${activePreview === tab.id ? 'active' : ''}`}
                      onClick={() => setActivePreview(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {rows.map((item) => (
                <div key={item.short} className="spatial-row">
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
                      {item.meta}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-capabilities" aria-labelledby="capabilities-heading">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 id="capabilities-heading" className="page-title">
                Dependable routing across every stage
              </h2>
              <p className="page-subtitle">
                Predictable visit caps, explicit link states, and role-based workspace controls.
              </p>
            </div>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-secondary">
                Create account <ArrowRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="capabilities-grid">
            {capabilities.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={title}
                className="capability-card stagger-item"
                style={{ '--stagger-delay': `${idx * 40}ms` }}
              >
                <div className="capability-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={ICON_STROKE} />
                </div>
                <h3 className="capability-title">{title}</h3>
                <p className="capability-desc">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span>LinkSnap 2026</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
            <Link to="/register" className="auth-link">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
