import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FIELD_LIMITS, lookupRegistrationStatus } from '../../lib/cyberRegistration';
import './portal-register.css';

const STATUS_META = {
  verified: {
    label: 'Verified',
    icon: 'fa-circle-check',
    className: 'status-badge--verified',
    desc: 'Your payment reference has been verified. Your seat for CyberXplore (Jan 20, 21 & 22) is confirmed.',
  },
  pending_verification: {
    label: 'Pending Verification',
    icon: 'fa-clock',
    className: 'status-badge--pending',
    desc: 'Your registration was received and is awaiting reconciliation of your payment reference against the college MyClassBoard receipt.',
  },
  rejected: {
    label: 'Action Required',
    icon: 'fa-circle-xmark',
    className: 'status-badge--rejected',
    desc: 'We could not verify this payment reference. Please contact the support team immediately with your payment receipt.',
  },
};

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

export default function PortalStatus() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = (searchParams.get('code') || '').trim().toUpperCase();

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const runLookup = useCallback(async (rawCode) => {
    const cleaned = String(rawCode || '').trim().toUpperCase();
    if (!cleaned) {
      setError('Enter your Registration Code (e.g., CSI-CYB-A1B2C3).');
      setResult(null);
      return;
    }
    if (!/^CSI-CYB-[A-Z0-9]{4,12}$/.test(cleaned)) {
      setError('Registration Code format should look like CSI-CYB-XXXXXX.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const record = await lookupRegistrationStatus(cleaned);
      setResult(record);
    } catch (err) {
      setError(err?.message || 'Could not verify status right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      runLookup(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    setCode(cleaned);
    if (cleaned) setSearchParams({ code: cleaned }, { replace: true });
    runLookup(cleaned);
  };

  const meta = result ? STATUS_META[result.status] || STATUS_META.pending_verification : null;

  return (
    <section className="portal-register-section">
      <div className="portal-container" style={{ maxWidth: 840 }}>
        <div className="reg-header">
          <Link to="/cyber-security" className="portal-nav-link portal-nav-back" style={{ paddingLeft: 0, marginBottom: 14 }}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            Back to CyberXplore Overview
          </Link>
          <span className="portal-kicker" style={{ display: 'block' }}>Status Verification</span>
          <h1 className="portal-section-title" style={{ fontSize: 'clamp(2rem, 4.6vw, 3.3rem)' }}>
            Check Registration Status
          </h1>
          <p className="portal-section-sub">
            Enter your Registration Code from your Acknowledgement PDF (for example, <strong>CSI-CYB-A1B2C3</strong>) to check whether your payment is Verified or Pending.
          </p>
        </div>

        <div className="portal-register-card">
          <form onSubmit={handleSubmit} className="status-form" noValidate>
            <div className="reg-field" style={{ flex: 1 }}>
              <div className="reg-label-row">
                <label htmlFor="status-code-input">Registration Code</label>
                <span
                  className={`reg-char-count${code.length >= FIELD_LIMITS.registrationCode.max ? ' is-max' : ''}`}
                  aria-live="polite"
                >
                  {code.length}/{FIELD_LIMITS.registrationCode.max}
                </span>
              </div>
              <input
                id="status-code-input"
                type="text"
                minLength={FIELD_LIMITS.registrationCode.min}
                maxLength={FIELD_LIMITS.registrationCode.max}
                placeholder="CSI-CYB-XXXXXX"
                autoCapitalize="characters"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, FIELD_LIMITS.registrationCode.max));
                  if (error) setError('');
                }}
              />
            </div>
            <button type="submit" className="portal-pill-cta status-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
                  Checking...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                  Verify Status
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="reg-error-banner" role="alert">
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div className="status-result-card" aria-busy="true" aria-label="Checking registration status">
              <div className="status-result-top">
                <div style={{ flex: 1 }}>
                  <div className="p-sk" style={{ height: 11, width: '28%', borderRadius: 4, marginBottom: 8 }} />
                  <div className="p-sk" style={{ height: 28, width: '54%', borderRadius: 6 }} />
                </div>
                <div className="p-sk" style={{ height: 34, width: 150, borderRadius: 999 }} />
              </div>
              <div className="p-sk" style={{ height: 14, width: '92%', borderRadius: 4 }} />
              <div className="p-sk" style={{ height: 14, width: '74%', borderRadius: 4 }} />
              <div className="reg-sk-grid">
                <div className="p-sk" style={{ height: 56, borderRadius: 10 }} />
                <div className="p-sk" style={{ height: 56, borderRadius: 10 }} />
              </div>
            </div>
          )}

          {result && meta && (
            <div className="status-result-card">
              <div className="status-result-top">
                <div>
                  <span className="portal-kicker" style={{ marginBottom: 4 }}>Registration Code</span>
                  <strong className="status-code-big">{result.registrationCode}</strong>
                </div>
                <span className={`status-badge ${meta.className}`}>
                  <i className={`fa-solid ${meta.icon}`} aria-hidden="true" />
                  {meta.label}
                </span>
              </div>

              <p className="status-result-desc">{meta.desc}</p>

              <dl className="reg-receipt-meta">
                <div>
                  <dt>Pass Pack</dt>
                  <dd>{result.passCount === 3 ? 'Bulk Pack (3 Passes)' : 'Single Pass (1 Person)'}</dd>
                </div>
                <div>
                  <dt>Amount</dt>
                  <dd>₹{result.amountInr}</dd>
                </div>
                <div>
                  <dt>Submitted On</dt>
                  <dd>{formatDateTime(result.createdAt)}</dd>
                </div>
                <div>
                  <dt>Competition Mode</dt>
                  <dd>Solo Only</dd>
                </div>
              </dl>

              {Array.isArray(result.participants) && result.participants.length > 0 && (
                <div className="status-members">
                  <span className="portal-kicker" style={{ marginBottom: 10 }}>
                    Registered Participant{result.participants.length > 1 ? 's' : ''} (Masked for Privacy)
                  </span>
                  <div className="status-members-grid">
                    {result.participants.map((member) => (
                      <div className="status-member-item" key={member.index}>
                        <span className="status-member-idx">#{member.index}</span>
                        <div>
                          <strong>{member.maskedName}</strong>
                          <small>{member.maskedRoll} · Year {member.year} · SOLO</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="status-support-row">
            <div>
              <strong>Contact Committee</strong>
              <span>Sai Hansika Rapuru (President) · +91 90590 19959</span>
              <span>Umesh Chandran Yenugula (Vice President) · +91 99125 76361</span>
            </div>
            <a href="tel:+919912576361" className="portal-pill-outline portal-glass">
              <i className="fa-solid fa-phone" aria-hidden="true" /> Call Committee
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
