import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Info, Link2, Tag, Zap } from 'lucide-react';
import api from '../../config/api';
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

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Create short URL</h1>
          <p className="page-subtitle">Shorten a destination URL or reserve a branded custom alias.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/urls')}>
          <ArrowLeft size={16} strokeWidth={ICON_STROKE} />
          Back to URLs
        </button>
      </div>

      <div style={{ maxWidth: 580 }}>
        <div className="mode-selector" role="radiogroup" aria-label="Link type">
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'standard'}
            className={`mode-btn ${mode === 'standard' ? 'active' : ''}`}
            onClick={() => setMode('standard')}
          >
            <span className="mode-btn-title">
              <Zap size={16} strokeWidth={ICON_STROKE} className={mode === 'standard' ? 'text-accent' : ''} />
              Standard link
            </span>
            <span className="mode-btn-desc">
              Auto-generated short code using your free slot quota
              {config?.maxVisitsPerFreeUrl ? ` (${config.maxVisitsPerFreeUrl} visits included)` : ''}.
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
              <Tag size={16} strokeWidth={ICON_STROKE} className={mode === 'custom' ? 'text-accent' : ''} />
              Custom alias
            </span>
            <span className="mode-btn-desc">
              Choose your own memorable slug. Requires one-time payment on checkout.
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
                  required
                />
              </div>
              <p className="form-hint">Full destination address where visitors will be redirected.</p>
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
                      required
                    />
                  </div>
                  <p className="form-hint">
                    3 to 50 characters. Letters, numbers, hyphens, and underscores only.
                  </p>
                </div>

                <div className="alert alert-info mb-4">
                  <Info size={16} strokeWidth={ICON_STROKE} />
                  <span>
                    Custom aliases start in pending status until checkout completes on the next screen.
                  </span>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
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
    </div>
  );
}
