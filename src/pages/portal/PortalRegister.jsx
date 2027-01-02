import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CYBER_PASS_OPTIONS,
  FIELD_LIMITS,
  PAYMENT_REDIRECT_NOTICE,
  REF_RE,
  createSessionId,
  emptyParticipant,
  playPaymentAlertSound,
  sanitizeParticipantForApi,
  stopPaymentVibration,
  submitCyberRegistration,
  syncDraftToServer,
  triggerPaymentVibration,
  validateParticipant,
} from '../../lib/cyberRegistration';
import {
  clearRegistrationDraft,
  loadRegistrationDraft,
  saveRegistrationDraft,
} from '../../lib/registrationDb';
import TurnstileWidget from './TurnstileWidget';
import RegistrationInvoice from './RegistrationInvoice';
import './portal-register.css';

function normalizeParticipants(count, existing = []) {
  return Array.from({ length: count }, (_, idx) => ({
    ...emptyParticipant(),
    ...(existing[idx] || {}),
  }));
}

export default function PortalRegister() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQueryPass = Number(searchParams.get('team')) === 3 ? 3 : 1;

  const [hydrated, setHydrated] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [sessionId, setSessionId] = useState(() => createSessionId());
  const [startedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState('');

  // stepKey: 'pass' | 'p-0' | 'p-1' | 'p-2' | 'preview' | 'payment' | 'done'
  const [passCount, setPassCount] = useState(initialQueryPass);
  const [currentStep, setCurrentStep] = useState('pass');
  const [participants, setParticipants] = useState(() => normalizeParticipants(initialQueryPass));
  const [fieldErrors, setFieldErrors] = useState({});
  const [ackSoloRule, setAckSoloRule] = useState(false);

  const [paymentLinkClicked, setPaymentLinkClicked] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentCountdown, setPaymentCountdown] = useState(0);
  const [paymentReference, setPaymentReference] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaRefreshKey, setCaptchaRefreshKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [failureCount, setFailureCount] = useState(0);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [copiedSupportInfo, setCopiedSupportInfo] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const syncTimerRef = useRef(null);
  const latestPayloadRef = useRef(null);
  const formAnchorRef = useRef(null);

  const selectedPass = useMemo(
    () => CYBER_PASS_OPTIONS.find((opt) => opt.count === passCount) || CYBER_PASS_OPTIONS[0],
    [passCount],
  );

  const stepsOrder = useMemo(() => {
    const pSteps = Array.from({ length: passCount }, (_, i) => `p-${i}`);
    return ['pass', ...pSteps, 'preview', 'payment'];
  }, [passCount]);

  const currentStepIndex = currentStep === 'done'
    ? stepsOrder.length
    : Math.max(0, stepsOrder.indexOf(currentStep));

  // Hydrate saved draft from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadRegistrationDraft().then((draft) => {
      if (!active) return;
      if (draft && typeof draft === 'object') {
        const validCount = draft.passCount === 3 ? 3 : 1;
        const queryOverride = searchParams.get('team');
        const resolvedCount = queryOverride === '3' ? 3 : queryOverride === '1' ? 1 : validCount;

        if (draft.sessionId) setSessionId(draft.sessionId);
        setPassCount(resolvedCount);
        setParticipants(normalizeParticipants(resolvedCount, Array.isArray(draft.participants) ? draft.participants : []));
        setPaymentReference(String(draft.paymentReference || ''));
        setPaymentLinkClicked(Boolean(draft.paymentLinkClicked));
        setAckSoloRule(Boolean(draft.ackSoloRule));

        const allowedSteps = ['pass', ...Array.from({ length: resolvedCount }, (_, i) => `p-${i}`), 'preview', 'payment'];
        if (draft.currentStep && allowedSteps.includes(draft.currentStep)) {
          setCurrentStep(draft.currentStep);
        }

        const hasData = (draft.participants || []).some(
          (p) => p?.name || p?.rollNumber || p?.email || p?.phone,
        ) || Boolean(draft.paymentReference);
        if (hasData) setRestoredNotice(true);
      }
      setHydrated(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Build sync/draft object
  const draftSnapshot = useMemo(
    () => ({
      sessionId,
      passCount,
      currentStep: currentStep === 'done' ? 'pass' : currentStep,
      participants: participants.slice(0, passCount),
      paymentReference,
      paymentLinkClicked,
      ackSoloRule,
    }),
    [sessionId, passCount, currentStep, participants, paymentReference, paymentLinkClicked, ackSoloRule],
  );

  useEffect(() => {
    latestPayloadRef.current = {
      sessionId,
      passCount,
      currentStep,
      participants: participants.slice(0, passCount).map(sanitizeParticipantForApi),
      paymentReference: paymentReference.trim(),
      paymentLinkClicked,
      website: honeypot,
    };
  }, [sessionId, passCount, currentStep, participants, paymentReference, paymentLinkClicked, honeypot]);

  // Persist to IndexedDB & silent debounced sync on edits
  useEffect(() => {
    if (!hydrated || currentStep === 'done') return undefined;
    saveRegistrationDraft(draftSnapshot);

    window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      if (latestPayloadRef.current) {
        syncDraftToServer(latestPayloadRef.current, false);
      }
    }, 1500);

    return () => window.clearTimeout(syncTimerRef.current);
  }, [hydrated, currentStep, draftSnapshot]);

  // Flush draft state when user leaves/switches to payment page
  useEffect(() => {
    if (!hydrated || currentStep === 'done') return undefined;
    const flush = () => {
      if (latestPayloadRef.current) {
        syncDraftToServer(latestPayloadRef.current, true);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hydrated, currentStep]);

  const scrollTop = () => {
    const el = formAnchorRef.current;
    if (!el) return;
    const navOffset = 104;
    const rect = el.getBoundingClientRect();
    // Only scroll when the form top is actually pushed above the viewport (or way below it).
    if (rect.top < navOffset || rect.top > window.innerHeight * 0.65) {
      const targetY = Math.max(0, window.scrollY + rect.top - navOffset);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handleSelectPass = (count) => {
    setPassCount(count);
    setParticipants((prev) => normalizeParticipants(count, prev));
    setFieldErrors({});
    setSubmitError('');
    setSearchParams({ team: String(count) }, { replace: true });
  };

  const handleParticipantChange = (index, field, value) => {
    let cleaned = value;
    if (field === 'name') {
      cleaned = value.slice(0, FIELD_LIMITS.name.max);
    } else if (field === 'rollNumber') {
      cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, FIELD_LIMITS.rollNumber.max);
    } else if (field === 'email') {
      cleaned = value.replace(/\s+/g, '').slice(0, FIELD_LIMITS.email.max);
    } else if (field === 'phone') {
      cleaned = value.replace(/\D/g, '').slice(0, FIELD_LIMITS.phone.max);
    }

    setParticipants((prev) => {
      const next = [...prev];
      next[index] = { ...(next[index] || emptyParticipant()), [field]: cleaned };
      return next;
    });

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const goNextFromPass = () => {
    setFieldErrors({});
    setSubmitError('');
    setCurrentStep('p-0');
    scrollTop();
  };

  const goNextFromParticipant = (index) => {
    const errors = validateParticipant(participants[index]);
    const currentRoll = String(participants[index]?.rollNumber || '').trim().toUpperCase();

    if (currentRoll && !errors.rollNumber) {
      const dupIndex = participants.findIndex(
        (p, i) => i !== index && i < passCount && String(p?.rollNumber || '').trim().toUpperCase() === currentRoll,
      );
      if (dupIndex !== -1) {
        errors.rollNumber = `This roll number is already entered for Participant ${dupIndex + 1}.`;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    if (index + 1 < passCount) {
      setCurrentStep(`p-${index + 1}`);
    } else {
      setCurrentStep('preview');
    }
    scrollTop();
  };

  const goBack = () => {
    setFieldErrors({});
    setSubmitError('');
    const idx = stepsOrder.indexOf(currentStep);
    if (idx > 0) {
      setCurrentStep(stepsOrder[idx - 1]);
      scrollTop();
    }
  };

  const goToPaymentStep = () => {
    // Re-validate all participants before allowing payment
    for (let i = 0; i < passCount; i += 1) {
      const errs = validateParticipant(participants[i]);
      if (Object.keys(errs).length > 0) {
        setCurrentStep(`p-${i}`);
        setFieldErrors(errs);
        setSubmitError(`Please fix Participant ${i + 1} details before proceeding to payment.`);
        scrollTop();
        return;
      }
    }
    if (!ackSoloRule) {
      setSubmitError('Please confirm that you understand the Day 3 Mini Cyber Competition is solo participation only.');
      return;
    }
    setSubmitError('');
    setCurrentStep('payment');
    scrollTop();
  };

  // Mandatory 10-second countdown timer while Important Payment Instruction modal is open
  useEffect(() => {
    if (!paymentModalOpen || paymentCountdown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setPaymentCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [paymentModalOpen, paymentCountdown]);

  // Stop vibration cleanly if modal closes or component unmounts
  useEffect(() => () => stopPaymentVibration(), []);

  // Lock background scroll while either modal is open
  useEffect(() => {
    const anyModalOpen = paymentModalOpen || supportModalOpen;
    if (!anyModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [paymentModalOpen, supportModalOpen]);

  const handleOpenPaymentWarning = () => {
    playPaymentAlertSound();
    triggerPaymentVibration();
    setPaymentLinkClicked(true);
    setPaymentCountdown(10);
    setPaymentModalOpen(true);
    if (latestPayloadRef.current) {
      syncDraftToServer({ ...latestPayloadRef.current, paymentLinkClicked: true }, true);
    }
  };

  const handleClosePaymentModal = () => {
    stopPaymentVibration();
    setPaymentModalOpen(false);
    setPaymentCountdown(0);
  };

  const handleContinueToPaymentSite = () => {
    if (paymentCountdown > 0) return;
    stopPaymentVibration();
    window.open(selectedPass.paymentUrl, '_blank', 'noopener,noreferrer');
    setPaymentModalOpen(false);
  };

  const handleToken = useCallback((token) => {
    setCaptchaToken(token);
  }, []);

  const handleStartFresh = async () => {
    await clearRegistrationDraft();
    setSessionId(createSessionId());
    setParticipants(normalizeParticipants(passCount));
    setPaymentReference('');
    setPaymentLinkClicked(false);
    setAckSoloRule(false);
    setFieldErrors({});
    setSubmitError('');
    setFailureCount(0);
    setRestoredNotice(false);
    setCurrentStep('pass');
    setCaptchaRefreshKey((k) => k + 1);
  };

  const recordFailure = (message, openImmediately = false) => {
    setSubmitError(message);
    setFailureCount((prev) => {
      const next = prev + 1;
      if (openImmediately || next >= 2) {
        setSupportModalOpen(true);
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError('');

    const cleanedRef = paymentReference.trim();
    if (!REF_RE.test(cleanedRef)) {
      recordFailure('Enter a valid Payment Reference / Transaction Number (6–64 letters, numbers, -, _, or /).');
      return;
    }

    if (!captchaToken) {
      setCaptchaRefreshKey((k) => k + 1);
      recordFailure('Please complete verification first. If it expired while paying, complete the refreshed check below.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitCyberRegistration({
        sessionId,
        passCount,
        participants: participants.slice(0, passCount).map(sanitizeParticipantForApi),
        paymentReference: cleanedRef,
        ackSoloRule,
        captchaToken,
        startedAt,
        website: honeypot,
      });

      await clearRegistrationDraft();
      setReceipt({
        registrationCode: result.registrationCode,
        passCount: result.passCount,
        amountInr: result.amountInr,
        createdAt: result.createdAt,
        paymentReference: cleanedRef,
        participants: participants.slice(0, passCount).map(sanitizeParticipantForApi),
      });
      setRestoredNotice(false);
      setFailureCount(0);
      setCurrentStep('done');
      scrollTop();
    } catch (err) {
      const code = err?.code || '';
      const shouldRefreshCaptcha = [
        'CAPTCHA_EXPIRED',
        'CAPTCHA_FAILED',
        'CAPTCHA_REQUIRED',
        'CAPTCHA_ACTION_MISMATCH',
        'CAPTCHA_HOSTNAME_INVALID',
      ].includes(code);

      if (shouldRefreshCaptcha) {
        setCaptchaRefreshKey((k) => k + 1);
      }

      const criticalError = ['RATE_LIMITED', 'SERVER_CONFIG_ERROR', 'CAPTCHA_NOT_CONFIGURED', 'DATABASE_ERROR'].includes(code);
      recordFailure(err?.message || 'Submission failed. Please check your internet connection and retry.', criticalError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySupportInfo = () => {
    const first = participants[0] || {};
    const lines = [
      'CSI GRIET CyberXplore — Support Request',
      `Session: ${sessionId}`,
      `Pass Pack: ${selectedPass.label} (₹${selectedPass.fee})`,
      `Name: ${first.name || '-'}`,
      `Roll: ${first.rollNumber || '-'}`,
      `Phone: ${first.phone || '-'}`,
      `Payment Ref: ${paymentReference || '-'}`,
      `Issue: ${submitError || 'Multiple registration errors'}`,
    ];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopiedSupportInfo(true);
      window.setTimeout(() => setCopiedSupportInfo(false), 2500);
    }).catch(() => {});
  };

  const stepLabel = (key) => {
    if (key === 'pass') return 'Pass';
    if (key.startsWith('p-')) return passCount === 1 ? 'Details' : `Member ${Number(key.split('-')[1]) + 1}`;
    if (key === 'preview') return 'Preview';
    return 'Payment';
  };

  const activeParticipantIndex = currentStep.startsWith('p-') ? Number(currentStep.split('-')[1]) : 0;

  return (
    <section className="portal-register-section">
      <div className="portal-container">
        <div className="reg-header">
          <Link to="/cyber-security" className="portal-nav-link portal-nav-back" style={{ paddingLeft: 0, marginBottom: 14 }}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            Back to CyberXplore Overview
          </Link>
          <span className="portal-kicker" style={{ display: 'block' }}>Registration · Jan 20, 21 &amp; 22</span>
          <h1 className="portal-section-title" style={{ fontSize: 'clamp(2.1rem, 4.8vw, 3.6rem)' }}>
            Register for CyberXplore
          </h1>
          <p className="portal-section-sub">
            The Art of Breaking the Defense — Real-world explanative &amp; hands-on learning, followed by Day 3 CTF Challenges (Mode: Solo).
          </p>
        </div>

        {/* Hidden anti-bot honeypot field */}
        <div className="reg-honeypot" aria-hidden="true">
          <label htmlFor="reg-website-field">Website</label>
          <input
            id="reg-website-field"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {restoredNotice && currentStep !== 'done' && (
          <div className="reg-draft-banner portal-glass" role="status">
            <span>
              <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
              Saved progress restored from this device.
            </span>
            <button type="button" onClick={handleStartFresh}>Start Fresh</button>
          </div>
        )}

        {/* Stepper */}
        <div ref={formAnchorRef} className="reg-form-anchor">
        {currentStep !== 'done' && (
          <ol className="reg-stepper" aria-label="Registration progress">
            {stepsOrder.map((key, idx) => {
              const isActive = idx === currentStepIndex;
              const isDone = idx < currentStepIndex;
              return (
                <li
                  key={key}
                  className={`reg-step${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                >
                  <span className="reg-step-num">{isDone ? <i className="fa-solid fa-check" /> : idx + 1}</span>
                  <span className="reg-step-label">{stepLabel(key)}</span>
                </li>
              );
            })}
          </ol>
        )}
        </div>

        <div className={`portal-register-grid${currentStep === 'done' ? ' portal-register-grid--single' : ''}`}>
          <div className="portal-register-card">
            {!hydrated ? (
              <div className="reg-sk-body" aria-busy="true" aria-label="Loading registration form">
                <div className="p-sk" style={{ height: 12, width: '32%', borderRadius: 4 }} />
                <div className="p-sk" style={{ height: 30, width: '58%', borderRadius: 6 }} />
                <div className="p-sk" style={{ height: 14, width: '88%', borderRadius: 4 }} />
                <div className="reg-sk-grid">
                  <div className="p-sk" style={{ height: 112, borderRadius: 14 }} />
                  <div className="p-sk" style={{ height: 112, borderRadius: 14 }} />
                </div>
                <div className="p-sk" style={{ height: 64, borderRadius: 12 }} />
                <div className="p-sk" style={{ height: 48, width: 210, borderRadius: 999 }} />
              </div>
            ) : (
            <>
            {/* ---------- STEP 1: PASS SELECTION ---------- */}
            {currentStep === 'pass' && (
              <div className="reg-pane">
                <div>
                  <span className="portal-kicker">Step 1 · Choose Your Pass</span>
                  <h2 className="reg-pane-title">Select pass type</h2>
                  <p className="reg-pane-sub">
                    Save ₹150 with the Bulk 3-Pass Pack. All participants still compete individually (solo) in the Day 3 Mini Cyber Competition.
                  </p>
                </div>

                <div className="reg-pass-grid" role="radiogroup" aria-label="Select pass option">
                  {CYBER_PASS_OPTIONS.map((option) => (
                    <button
                      key={option.count}
                      type="button"
                      role="radio"
                      aria-checked={passCount === option.count}
                      className={`portal-team-opt${passCount === option.count ? ' is-selected' : ''}`}
                      onClick={() => handleSelectPass(option.count)}
                    >
                      <span>{option.subtitle}</span>
                      <strong>₹{option.fee}</strong>
                      <small>{option.label} · {option.formula}</small>
                    </button>
                  ))}
                </div>

                <div className="portal-solo-banner portal-glass" style={{ marginTop: 0 }}>
                  <i className="fa-solid fa-user-shield" aria-hidden="true" />
                  <p>
                    <strong>Solo Competition Rule:</strong> Even if you buy the Bulk 3-Pass Pack for the discount, every attendee participates <strong>solo</strong> in the Day 3 Mini Cyber Competition.
                  </p>
                </div>

                <div className="reg-nav-actions">
                  <button type="button" className="portal-pill-cta" onClick={goNextFromPass}>
                    Continue to Details <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* ---------- STEP 2: PARTICIPANT DETAILS ---------- */}
            {currentStep.startsWith('p-') && (
              <div className="reg-pane">
                <div>
                  <span className="portal-kicker">
                    {passCount === 1
                      ? 'Participant Details'
                      : `Participant ${activeParticipantIndex + 1} of ${passCount}`}
                  </span>
                  <h2 className="reg-pane-title">
                    {passCount === 1 ? 'Enter your details' : `Member ${activeParticipantIndex + 1} details`}
                  </h2>
                  <p className="reg-pane-sub">
                    Your name will be printed exactly as entered on your official CSI GRIET certificate.
                  </p>
                </div>

                {submitError && (
                  <div className="reg-error-banner" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="reg-form-grid">
                  <div className="reg-field reg-field--full">
                    <div className="reg-label-row">
                      <label htmlFor={`p-${activeParticipantIndex}-name`}>
                        Full Name <span>(Used on Certificate)</span>
                      </label>
                      <span
                        className={`reg-char-count${(participants[activeParticipantIndex]?.name || '').length >= FIELD_LIMITS.name.max ? ' is-max' : ''}`}
                        aria-live="polite"
                      >
                        {(participants[activeParticipantIndex]?.name || '').length}/{FIELD_LIMITS.name.max}
                      </span>
                    </div>
                    <input
                      id={`p-${activeParticipantIndex}-name`}
                      type="text"
                      minLength={FIELD_LIMITS.name.min}
                      maxLength={FIELD_LIMITS.name.max}
                      placeholder="e.g., Sai Kiran Reddy"
                      autoComplete="name"
                      value={participants[activeParticipantIndex]?.name || ''}
                      onChange={(e) => handleParticipantChange(activeParticipantIndex, 'name', e.target.value)}
                      className={fieldErrors.name ? 'has-error' : ''}
                    />
                    {fieldErrors.name && <p className="reg-field-err">{fieldErrors.name}</p>}
                  </div>

                  <div className="reg-field">
                    <div className="reg-label-row">
                      <label htmlFor={`p-${activeParticipantIndex}-roll`}>Roll Number</label>
                      <span
                        className={`reg-char-count${(participants[activeParticipantIndex]?.rollNumber || '').length >= FIELD_LIMITS.rollNumber.max ? ' is-max' : ''}`}
                        aria-live="polite"
                      >
                        {(participants[activeParticipantIndex]?.rollNumber || '').length}/{FIELD_LIMITS.rollNumber.max}
                      </span>
                    </div>
                    <input
                      id={`p-${activeParticipantIndex}-roll`}
                      type="text"
                      minLength={FIELD_LIMITS.rollNumber.min}
                      maxLength={FIELD_LIMITS.rollNumber.max}
                      placeholder="e.g., 23241A0501"
                      autoCapitalize="characters"
                      value={participants[activeParticipantIndex]?.rollNumber || ''}
                      onChange={(e) => handleParticipantChange(activeParticipantIndex, 'rollNumber', e.target.value)}
                      className={fieldErrors.rollNumber ? 'has-error' : ''}
                    />
                    {fieldErrors.rollNumber && <p className="reg-field-err">{fieldErrors.rollNumber}</p>}
                  </div>

                  <div className="reg-field">
                    <span className="reg-field-label">Year of Study</span>
                    <div className="reg-year-pills" role="radiogroup" aria-label="Year of study">
                      {['1', '2', '3', '4'].map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          role="radio"
                          aria-checked={String(participants[activeParticipantIndex]?.year) === yr}
                          className={`reg-year-pill${String(participants[activeParticipantIndex]?.year) === yr ? ' is-selected' : ''}`}
                          onClick={() => handleParticipantChange(activeParticipantIndex, 'year', yr)}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                    {fieldErrors.year && <p className="reg-field-err">{fieldErrors.year}</p>}
                  </div>

                  <div className="reg-field">
                    <div className="reg-label-row">
                      <label htmlFor={`p-${activeParticipantIndex}-email`}>Email Address</label>
                      <span
                        className={`reg-char-count${(participants[activeParticipantIndex]?.email || '').length >= FIELD_LIMITS.email.max ? ' is-max' : ''}`}
                        aria-live="polite"
                      >
                        {(participants[activeParticipantIndex]?.email || '').length}/{FIELD_LIMITS.email.max}
                      </span>
                    </div>
                    <input
                      id={`p-${activeParticipantIndex}-email`}
                      type="email"
                      minLength={FIELD_LIMITS.email.min}
                      maxLength={FIELD_LIMITS.email.max}
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={participants[activeParticipantIndex]?.email || ''}
                      onChange={(e) => handleParticipantChange(activeParticipantIndex, 'email', e.target.value)}
                      className={fieldErrors.email ? 'has-error' : ''}
                    />
                    {fieldErrors.email && <p className="reg-field-err">{fieldErrors.email}</p>}
                  </div>

                  <div className="reg-field">
                    <div className="reg-label-row">
                      <label htmlFor={`p-${activeParticipantIndex}-phone`}>Phone Number</label>
                      <span
                        className={`reg-char-count${(participants[activeParticipantIndex]?.phone || '').length >= FIELD_LIMITS.phone.max ? ' is-max' : ''}`}
                        aria-live="polite"
                      >
                        {(participants[activeParticipantIndex]?.phone || '').length}/{FIELD_LIMITS.phone.max}
                      </span>
                    </div>
                    <input
                      id={`p-${activeParticipantIndex}-phone`}
                      type="tel"
                      inputMode="numeric"
                      minLength={FIELD_LIMITS.phone.min}
                      maxLength={FIELD_LIMITS.phone.max}
                      placeholder="10-digit mobile number"
                      autoComplete="tel"
                      value={participants[activeParticipantIndex]?.phone || ''}
                      onChange={(e) => handleParticipantChange(activeParticipantIndex, 'phone', e.target.value)}
                      className={fieldErrors.phone ? 'has-error' : ''}
                    />
                    {fieldErrors.phone && <p className="reg-field-err">{fieldErrors.phone}</p>}
                  </div>
                </div>

                <div className="reg-nav-actions">
                  <button type="button" className="portal-pill-outline portal-glass" onClick={goBack}>
                    <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back
                  </button>
                  <button
                    type="button"
                    className="portal-pill-cta"
                    onClick={() => goNextFromParticipant(activeParticipantIndex)}
                  >
                    {activeParticipantIndex + 1 < passCount ? `Next: Member ${activeParticipantIndex + 2}` : 'Review Preview'}
                    <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* ---------- STEP 3: PREVIEW & CONFIRM ---------- */}
            {currentStep === 'preview' && (
              <div className="reg-pane">
                <div>
                  <span className="portal-kicker">Preview</span>
                  <h2 className="reg-pane-title">Check every detail carefully</h2>
                  <p className="reg-pane-sub">
                    Confirm names and roll numbers before paying. Participant names will be printed directly on certificates.
                  </p>
                </div>

                {submitError && (
                  <div className="reg-error-banner" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="reg-preview-list">
                  {participants.slice(0, passCount).map((p, idx) => (
                    <div className="reg-preview-card" key={idx}>
                      <div className="reg-preview-head">
                        <span>{passCount === 1 ? 'Participant' : `Participant ${idx + 1}`} · Solo Competitor</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFieldErrors({});
                            setCurrentStep(`p-${idx}`);
                            scrollTop();
                          }}
                        >
                          <i className="fa-solid fa-pen" aria-hidden="true" /> Edit
                        </button>
                      </div>
                      <dl className="reg-preview-dl">
                        <div><dt>Full Name</dt><dd>{p.name}</dd></div>
                        <div><dt>Roll Number</dt><dd>{p.rollNumber}</dd></div>
                        <div><dt>Year</dt><dd>Year {p.year}</dd></div>
                        <div><dt>Email</dt><dd>{p.email}</dd></div>
                        <div><dt>Phone</dt><dd>+91 {p.phone}</dd></div>
                      </dl>
                    </div>
                  ))}
                </div>

                <label className="reg-check-row">
                  <input
                    type="checkbox"
                    checked={ackSoloRule}
                    onChange={(e) => {
                      setAckSoloRule(e.target.checked);
                      if (e.target.checked) setSubmitError('');
                    }}
                  />
                  <span>
                    I confirm all details above are accurate for my certificate, understand that Day 3 CTF Challenges are <strong>Mode: Solo</strong> (challenge-based learning), and agree to the{' '}
                    <a href="#/cyber-security/policies" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: '#ffffff' }}>Data Privacy &amp; Refund Policies</a>.
                  </span>
                </label>

                <div className="reg-nav-actions">
                  <button type="button" className="portal-pill-outline portal-glass" onClick={goBack}>
                    <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back
                  </button>
                  <button type="button" className="portal-pill-cta" onClick={goToPaymentStep}>
                    Proceed to Payment (₹{selectedPass.fee}) <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* ---------- STEP 4: PAYMENT & CAPTCHA VERIFICATION ---------- */}
            {currentStep === 'payment' && (
              <form className="reg-pane" onSubmit={handleSubmit} noValidate>
                <div>
                  <span className="portal-kicker">Final Step · Payment &amp; Verification</span>
                  <h2 className="reg-pane-title">Pay ₹{selectedPass.fee} &amp; submit reference</h2>
                  <p className="reg-pane-sub">
                    Complete payment on the official college portal, then paste your Reference / Transaction Number below and complete Verification.
                  </p>
                </div>

                <div className="reg-pay-box">
                  <div className="reg-pay-box-top">
                    <div>
                      <span className="portal-kicker" style={{ marginBottom: 4 }}>Official College Payment Link</span>
                      <strong>Amount Payable: ₹{selectedPass.fee}</strong>
                    </div>
                    <button type="button" className="portal-pill-cta" onClick={handleOpenPaymentWarning}>
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                      {paymentLinkClicked ? 'Open Payment Link Again' : `Pay ₹${selectedPass.fee} Now`}
                    </button>
                  </div>
                  <p className="reg-pay-note reg-pay-note--white">
                    {PAYMENT_REDIRECT_NOTICE}{' '}
                    <strong className="reg-blink-only">After payment, return to this site and submit the form.</strong>
                  </p>
                </div>

                <div className="reg-field">
                  <div className="reg-label-row">
                    <label htmlFor="payment-ref-input">Payment Reference / Transaction Number</label>
                    <span
                      className={`reg-char-count${paymentReference.length >= FIELD_LIMITS.paymentReference.max ? ' is-max' : ''}`}
                      aria-live="polite"
                    >
                      {paymentReference.length}/{FIELD_LIMITS.paymentReference.max}
                    </span>
                  </div>
                  <input
                    id="payment-ref-input"
                    type="text"
                    minLength={FIELD_LIMITS.paymentReference.min}
                    maxLength={FIELD_LIMITS.paymentReference.max}
                    placeholder="Paste Reference / Transaction ID after payment"
                    value={paymentReference}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^A-Za-z0-9/_-]/g, '').slice(0, FIELD_LIMITS.paymentReference.max);
                      setPaymentReference(cleaned);
                      if (submitError) setSubmitError('');
                    }}
                  />
                  <small className="reg-hint">Found on your MyClassBoard payment confirmation receipt ({FIELD_LIMITS.paymentReference.min}–{FIELD_LIMITS.paymentReference.max} characters).</small>
                </div>

                <TurnstileWidget
                  onToken={handleToken}
                  refreshTrigger={captchaRefreshKey}
                />

                {submitError && (
                  <div className="reg-error-banner" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="reg-nav-actions">
                  <button type="button" className="portal-pill-outline portal-glass" onClick={goBack} disabled={submitting}>
                    <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Preview
                  </button>
                  <button type="submit" className="portal-pill-cta" disabled={submitting}>
                    {submitting ? (
                      <>
                        <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
                        Verifying &amp; Submitting...
                      </>
                    ) : (
                      <>
                        Submit Registration <i className="fa-solid fa-check" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>

                <p className="reg-submit-policy-note">
                  By submitting, you confirm your acceptance of the{' '}
                  <a href="#/cyber-security/policies" target="_blank" rel="noopener noreferrer">Data Privacy Policy</a>
                  {' '}and{' '}
                  <a href="#/cyber-security/policies" target="_blank" rel="noopener noreferrer">Refund Policy</a>.
                </p>

                {failureCount > 0 && (
                  <button type="button" className="reg-support-inline" onClick={() => setSupportModalOpen(true)}>
                    Having trouble submitting? Contact Support Team
                  </button>
                )}
              </form>
            )}

            {/* ---------- STEP 5: REGISTRATION COMPLETE & ACKNOWLEDGEMENT ---------- */}
            {currentStep === 'done' && receipt && (
              <div className="reg-pane reg-receipt">
                <div className="reg-receipt-badge">
                  <i className="fa-solid fa-check" aria-hidden="true" />
                </div>
                <div className="reg-receipt-top-copy">
                  <span className="portal-kicker" style={{ display: 'block', textAlign: 'center', marginBottom: 8 }}>
                    {receipt.registrationCode}
                  </span>
                  <h2 className="reg-pane-title" style={{ textAlign: 'center' }}>
                    Registration Complete
                  </h2>
                  <p className="reg-pane-sub" style={{ textAlign: 'center', maxWidth: 560, margin: '8px auto 0' }}>
                    Download your ack sheet below. You can verify your payment status anytime using your Registration Code.
                  </p>
                </div>

                <RegistrationInvoice receipt={receipt} />

                <div className="reg-nav-actions" style={{ justifyContent: 'center' }}>
                  <Link to="/cyber-security" className="portal-pill-outline portal-glass">
                    Back to CyberXplore
                  </Link>
                </div>
              </div>
            )}
            </>
            )}
          </div>

          {/* Side Summary Column */}
          {currentStep !== 'done' && (
            <aside className="portal-summary-card" aria-label="Registration summary">
              <span className="portal-kicker" style={{ marginBottom: 0 }}>Fee Summary</span>
              <div className="portal-summary-row">
                <span>Event</span>
                <strong>CyberXplore</strong>
              </div>
              <div className="portal-summary-row">
                <span>Dates</span>
                <strong>Jan 20, 21 &amp; 22</strong>
              </div>
              <div className="portal-summary-row">
                <span>Selected Pack</span>
                <strong>{selectedPass.label} ({selectedPass.subtitle})</strong>
              </div>
              <div className="portal-summary-row">
                <span>Mode</span>
                <strong>Solo (CTF Challenges)</strong>
              </div>
              <div className="portal-summary-row">
                <span>Prize Pool</span>
                <strong>Worth ₹3,000</strong>
              </div>
              <div className="portal-summary-total">
                <span>Total Fee</span>
                <strong>₹{selectedPass.fee}</strong>
              </div>
              <div className="reg-summary-support">
                <span>Need help?</span>
                <button type="button" onClick={() => setSupportModalOpen(true)}>
                  Contact Support Team
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* ---------- PAYMENT REDIRECT NOTIFICATION MODAL (rendered on document.body) ---------- */}
      {paymentModalOpen && createPortal(
        <div className="reg-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="pay-alert-title">
          <div className="reg-modal">
            <div className="reg-alert-pill">
              IMPORTANT PAYMENT INSTRUCTION
            </div>
            <h3 id="pay-alert-title">Before You Go to Payment</h3>
            <p className="reg-modal-lead">
              {PAYMENT_REDIRECT_NOTICE}
            </p>
            <p className="reg-modal-blink-line">
              <strong className="reg-blink-only">After payment, return to this site and submit the form.</strong>
            </p>
            <div className="reg-modal-steps">
              <span><strong>1.</strong> Complete ₹{selectedPass.fee} payment on the college portal</span>
              <span><strong>2.</strong> Copy the Reference / Transaction Number</span>
              <span><strong>3.</strong> After payment, return to this site, paste it &amp; submit</span>
            </div>
            {paymentCountdown > 0 && (
              <div className="reg-countdown-wrap" aria-live="polite">
                <div className="reg-countdown-meta">
                  <span>Please read carefully before proceeding</span>
                  <strong>{paymentCountdown}s</strong>
                </div>
                <div className="reg-countdown-track">
                  <div
                    className="reg-countdown-bar"
                    style={{ width: `${((10 - paymentCountdown) / 10) * 100}%` }}
                  />
                </div>
              </div>
            )}
            <div className="reg-modal-actions">
              <button
                type="button"
                className="portal-pill-cta"
                onClick={handleContinueToPaymentSite}
                disabled={paymentCountdown > 0}
              >
                {paymentCountdown > 0 ? (
                  <>Wait {paymentCountdown}s to Continue</>
                ) : (
                  <>
                    Continue to Payment Link <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                  </>
                )}
              </button>
              <button type="button" className="portal-pill-outline" onClick={handleClosePaymentModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* ---------- SUPPORT TEAM POPUP (rendered on document.body) ---------- */}
      {supportModalOpen && createPortal(
        <div
          className="reg-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSupportModalOpen(false); }}
        >
          <div className="reg-modal">
            <span className="portal-kicker" style={{ marginBottom: 6 }}>Need Assistance?</span>
            <h3 id="support-modal-title">Contact Support Team</h3>
            <p className="reg-modal-lead">
              {failureCount >= 2
                ? 'We noticed multiple failed attempts. Reach out to our support team so we can help you complete your registration without losing your progress.'
                : 'Have a question about payment, roll numbers, or registration? Our support team is ready to help.'}
            </p>
            <div className="reg-support-list">
              <a href="tel:+919912576361" className="reg-support-link">
                <i className="fa-solid fa-phone" aria-hidden="true" />
                <div>
                  <strong>Umesh Chandran Yenugula</strong>
                  <span>+91 99125 76361</span>
                </div>
              </a>
              <a href="tel:+919059019959" className="reg-support-link">
                <i className="fa-solid fa-phone" aria-hidden="true" />
                <div>
                  <strong>Sai Hansika Rapuru</strong>
                  <span>+91 90590 19959</span>
                </div>
              </a>
              <a href="mailto:csigriet2023@gmail.com?subject=Cyber%20Security%20Registration%20Support" className="reg-support-link">
                <i className="fa-solid fa-envelope" aria-hidden="true" />
                <div>
                  <strong>Email Support</strong>
                  <span>csigriet2023@gmail.com</span>
                </div>
              </a>
            </div>
            <div className="reg-modal-actions">
              <button type="button" className="portal-pill-outline" onClick={handleCopySupportInfo}>
                <i className={`fa-solid ${copiedSupportInfo ? 'fa-check' : 'fa-copy'}`} aria-hidden="true" />
                {copiedSupportInfo ? 'Details Copied' : 'Copy Error Details'}
              </button>
              <button type="button" className="portal-pill-cta" onClick={() => setSupportModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
