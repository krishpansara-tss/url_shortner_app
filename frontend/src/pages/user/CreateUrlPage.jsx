import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Info, Link2, Tag, Zap } from 'lucide-react';
import { StatusBadge } from '../../components/ui';
import api, { API_BASE_URL } from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

export default function CreateUrlPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('standard');
  const [longUrl, setLongUrl] = useState(location.state?.prefill || '');
  const [alias, setAlias] = useState('');
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get('/api/v1/admin/system-config/public')
      .then((res) => setConfig(res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!longUrl.trim()) {
      toast.error('Enter a destination URL');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'standard') {
        await api.post('/api/v1/urls', { longUrl });
        toast.success('Short URL created');
        navigate('/urls');
      } else {
        if (!alias.trim()) {
          toast.error('Enter a custom alias');
          setLoading(false);
          return;
        }
        const res = await api.post('/api/v1/urls/custom', { longUrl, alias });
        toast.success('Custom alias reserved. Complete payment to activate.');
        navigate(`/payments/${res.data.paymentId}`, { state: { payment: res.data } });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to create short URL');
    } finally {
      setLoading(false);
    }
  };

  const previewSlug = mode === 'custom' ? (alias.trim() || 'your-alias') : 'auto-7ch';
  const previewRedirect = `${API_BASE_URL}/api/v1/urls/redirect/${previewSlug}`;

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Create short URL</h1>
          <p className="page-subtitle">Shorten a destination URL or reserve a branded custom alias.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/urls')}>
          <ArrowLeft size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          Back to URLs
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div>
          <div className="mode-selector" role="radiogroup" aria-label="Link type">
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'standard'}
              className={`mode-btn ${mode === 'standard' ? 'active' : ''}`}
              onClick={() => setMode('standard')}
            >
              <span className="mode-btn-title">
                <Zap size={16} strokeWidth={ICON_STROKE} className={mode === 'standard' ? 'text-accent' : ''} aria-hidden="true" />
                Standard link
              </span>
              <span className="mode-btn-desc">
                Auto-generated short code using 1 starter slot
                {config?.maxVisitsPerFreeUrl ? ` (${config.maxVisitsPerFreeUrl} visits)` : ''}.
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={mode === 'custom'}
              className={`mode-btn ${mode === 'custom' ? 'active' : ''}`}
              onClick={() => setMode('custom')}
            >
              <span className="mode-btn-title">
                <Tag size={16} strokeWidth={ICON_STROKE} className={mode === 'custom' ? 'text-accent' : ''} aria-hidden="true" />
                Custom alias
              </span>
              <span className="mode-btn-desc">
                Choose your own memorable slug. Activates after checkout.
              </span>
            </button>
          </div>

          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="create-long-url">
                  Destination URL
                </label>
                <div className="form-input-group has-prefix">
                  <span className="form-input-prefix" aria-hidden="true">
                    <Link2 size={16} strokeWidth={ICON_STROKE} />
                  </span>
                  <input
                    id="create-long-url"
                    className="form-input"
                    type="text"
                    placeholder="https://example.com/documentation/release-notes"
                    value={longUrl}
                    onChange={(e) => setLongUrl(e.target.value)}
                    aria-describedby="create-url-hint"
                    required
                  />
                </div>
                <p id="create-url-hint" className="form-hint">
                  Include https:// or http:// destination address for visitor redirection.
                </p>
              </div>

              {mode === 'custom' && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-custom-alias">
                      Custom alias
                    </label>
                    <div className="form-input-group has-prefix">
                      <span className="form-input-prefix" aria-hidden="true">
                        <Tag size={16} strokeWidth={ICON_STROKE} />
                      </span>
                      <input
                        id="create-custom-alias"
                        className="form-input text-mono"
                        type="text"
                        placeholder="q4-launch"
                        value={alias}
                        onChange={(e) => setAlias(e.target.value)}
                        pattern="^[a-zA-Z0-9\-_]+$"
                        minLength={3}
                        maxLength={50}
                        aria-describedby="create-alias-hint"
                        required
                      />
                    </div>
                    <p id="create-alias-hint" className="form-hint">
                      3 to 50 characters. Letters, numbers, hyphens, and underscores only.
                    </p>
                  </div>

                  <div className="alert alert-info mb-4">
                    <Info size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                    <span>
                      Custom aliases stay inactive until the reservation payment completes on the next screen.
                    </span>
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} aria-busy={loading}>
                {loading ? (
                  <span className="spinner" aria-hidden="true" />
                ) : mode === 'standard' ? (
                  'Create short URL'
                ) : (
                  'Reserve alias and continue to payment'
                )}
              </button>
            </form>
          </div>
        </div>

        <aside className="card-glass" style={{ padding: 'var(--space-6)' }} aria-label="Live link preview">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Route preview</h2>
            <StatusBadge status={mode === 'standard' ? 'ACTIVE' : 'INACTIVE'} />
          </div>

          <div
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: 'var(--text-12)', color: 'var(--color-muted)', marginBottom: 4 }}>
              Redirect endpoint
            </div>
            <div className="text-mono text-accent" style={{ fontSize: 'var(--text-14)', wordBreak: 'break-all' }}>
              {previewRedirect}
            </div>
            <div className="divider" style={{ margin: 'var(--space-3) 0' }} />
            <div className="flex items-center gap-2 text-muted" style={{ fontSize: 'var(--text-12)' }}>
              <ExternalLink size={12} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {longUrl.trim() || 'https://example.com/...'}
              </span>
            </div>
          </div>

          {config && (
            <div className="mt-4">
              <div className="info-row">
                <span className="info-label">Visit allowance</span>
                <span className="info-value tabular-nums">{config.maxVisitsPerFreeUrl} visits</span>
              </div>
              <div className="info-row">
                <span className="info-label">Expiration window</span>
                <span className="info-value">1 year</span>
              </div>
              <div className="info-row">
                <span className="info-label">Renewal rate</span>
                <span className="info-value tabular-nums">
                  ₹{config.renewalFee} (+{config.renewalVisitsGranted} visits)
                </span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
