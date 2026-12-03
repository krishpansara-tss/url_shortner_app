import { useCallback, useEffect, useState } from 'react';
import { IndianRupee, Layers, Link2, RotateCcw, RotateCw, Save, Users } from 'lucide-react';
import { ErrorState, TableSkeleton } from '../../components/ui';
import api from '../../config/api';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const FIELDS = [
  {
    key: 'maxVisitsPerFreeUrl',
    label: 'Max visits per free URL',
    desc: 'Redirect cap applied to each standard free link.',
    type: 'number',
    icon: Link2,
    isCurrency: false,
  },
  {
    key: 'freeUrlQuotaPerUser',
    label: 'Free URL quota per user',
    desc: 'Initial link slots granted to every new account.',
    type: 'number',
    icon: Users,
    isCurrency: false,
  },
  {
    key: 'renewalFee',
    label: 'Renewal fee (₹)',
    desc: 'Charge to renew an exhausted or expired link.',
    type: 'number',
    step: '0.01',
    icon: IndianRupee,
    isCurrency: true,
  },
  {
    key: 'renewalVisitsGranted',
    label: 'Renewal visits granted',
    desc: 'Additional redirects added upon paying for a renewal.',
    type: 'number',
    icon: RotateCw,
    isCurrency: false,
  },
  {
    key: 'pricePerAdditionalSlot',
    label: 'Price per additional slot (₹)',
    desc: 'Charge for purchasing an extra link slot.',
    type: 'number',
    step: '0.01',
    icon: Layers,
    isCurrency: true,
  },
];

export default function AdminSystemConfigPage() {
  const [config, setConfig] = useState(null);
  const [form, setForm] = useState({
    maxVisitsPerFreeUrl: '',
    renewalFee: '',
    renewalVisitsGranted: '',
    freeUrlQuotaPerUser: '',
    pricePerAdditionalSlot: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const syncForm = (data) => {
    setForm({
      maxVisitsPerFreeUrl: data.maxVisitsPerFreeUrl ?? '',
      renewalFee: data.renewalFee ?? '',
      renewalVisitsGranted: data.renewalVisitsGranted ?? '',
      freeUrlQuotaPerUser: data.freeUrlQuotaPerUser ?? '',
      pricePerAdditionalSlot: data.pricePerAdditionalSlot ?? '',
    });
  };

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/admin/system-config');
      setConfig(res.data);
      syncForm(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load system configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        maxVisitsPerFreeUrl: parseInt(form.maxVisitsPerFreeUrl, 10),
        renewalFee: parseFloat(form.renewalFee),
        renewalVisitsGranted: parseInt(form.renewalVisitsGranted, 10),
        freeUrlQuotaPerUser: parseInt(form.freeUrlQuotaPerUser, 10),
        pricePerAdditionalSlot: parseFloat(form.pricePerAdditionalSlot),
      };
      const res = await api.put('/api/v1/admin/system-config', payload);
      setConfig(res.data);
      syncForm(res.data);
      toast.success('System configuration saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update system configuration');
    } finally {
      setSaving(false);
    }
  };

  const isDirty = Boolean(
    config &&
      FIELDS.some((f) => String(form[f.key]) !== String(config[f.key] ?? ''))
  );

  return (
    <div className="animate-fade">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">System configuration</h1>
          <p className="page-subtitle">Set global visit caps, starter quotas, and billing rates.</p>
        </div>
        {isDirty && (
          <span className="badge badge-pending">
            <span className="badge-dot" aria-hidden="true" />
            Unsaved changes
          </span>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchConfig} />
      ) : loading ? (
        <TableSkeleton rows={5} cols={2} />
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card" aria-labelledby="update-config-heading">
            <h2 id="update-config-heading" className="section-title mb-4">
              Update parameters
            </h2>
            <form onSubmit={handleSubmit}>
              {FIELDS.map(({ key, label, desc, type, step, icon: Icon }) => (
                <div className="form-group" key={key}>
                  <label className="form-label" htmlFor={`cfg-${key}`}>
                    {label}
                  </label>
                  <div className="form-input-group has-prefix">
                    <span className="form-input-prefix" aria-hidden="true">
                      <Icon size={16} strokeWidth={ICON_STROKE} />
                    </span>
                    <input
                      id={`cfg-${key}`}
                      className="form-input tabular-nums"
                      type={type}
                      step={step || '1'}
                      min="0"
                      value={form[key]}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                      aria-describedby={`cfg-hint-${key}`}
                      required
                    />
                  </div>
                  <p id={`cfg-hint-${key}`} className="form-hint">
                    {desc}
                  </p>
                </div>
              ))}

              <div className="flex items-center gap-2 mt-2">
                <button type="submit" className="btn btn-primary btn-lg" disabled={saving} aria-busy={saving}>
                  {saving ? (
                    <span className="spinner" aria-hidden="true" />
                  ) : (
                    <>
                      <Save size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Save configuration
                    </>
                  )}
                </button>
                {isDirty && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-lg"
                    onClick={() => syncForm(config)}
                  >
                    <RotateCcw size={16} strokeWidth={ICON_STROKE} aria-hidden="true" /> Reset
                  </button>
                )}
              </div>
            </form>
          </section>

          {config && (
            <section className="card" aria-labelledby="active-config-heading">
              <h2 id="active-config-heading" className="section-title mb-4">
                Active values
              </h2>
              <div>
                {FIELDS.map(({ key, label, isCurrency }) => (
                  <div key={key} className="info-row">
                    <span className="info-label">{label}</span>
                    <span className="info-value tabular-nums">
                      {isCurrency ? `₹${config[key]}` : config[key]}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
