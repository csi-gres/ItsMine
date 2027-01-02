import { APP_CONFIG } from './supabase';

export const CYBER_PASS_OPTIONS = [
  {
    count: 1,
    label: 'Single Pass',
    subtitle: '1 Person',
    fee: 250,
    formula: '1 × ₹250',
    paymentUrl: 'https://corp37.myclassboard.com/SchoolOnlinePayment/9CB0808C-7DEE-4791-9A7E-2C54AE1BE7C3/8A0498D3-63B5-4587-9CCE-5C66A226A215',
  },
  {
    count: 3,
    label: 'Bulk Pack',
    subtitle: '3 Passes',
    fee: 600,
    formula: 'Flat bundle · Save ₹150 (₹200/person)',
    paymentUrl: 'https://corp37.myclassboard.com/SchoolOnlinePayment/07C4F57F-2E09-43ED-A747-5C11B2488C1F/8A0498D3-63B5-4587-9CCE-5C66A226A215',
  },
];

export const PAYMENT_REDIRECT_NOTICE =
  'You will be redirected to the college payment portal. Complete your payment there and copy the Reference / Transaction Number.';

export const EDGE_FUNCTION_URL =
  import.meta.env.VITE_CYBER_REGISTER_URL ||
  `${APP_CONFIG.SUPABASE_URL}/functions/v1/registrations`;

export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();

export function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function emptyParticipant() {
  return { name: '', rollNumber: '', year: '', email: '', phone: '' };
}

export const FIELD_LIMITS = {
  name: { min: 2, max: 60 },
  rollNumber: { min: 6, max: 18 },
  email: { min: 5, max: 100 },
  phone: { min: 10, max: 10 },
  paymentReference: { min: 6, max: 64 },
  registrationCode: { min: 12, max: 20 },
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[6-9][0-9]{9}$/;
export const ROLL_RE = /^[A-Za-z0-9]{6,18}$/;
export const REF_RE = /^[A-Za-z0-9/_-]{6,64}$/;

export function validateParticipant(p) {
  const errors = {};
  const name = String(p?.name || '').replace(/\s+/g, ' ').trim();
  const rollNumber = String(p?.rollNumber || '').replace(/\s+/g, '').toUpperCase();
  const year = String(p?.year || '').trim();
  const email = String(p?.email || '').trim().toLowerCase();
  const phone = String(p?.phone || '').replace(/\D/g, '').slice(-10);

  if (name.length < FIELD_LIMITS.name.min) errors.name = 'Enter your full name as it should appear on the certificate.';
  else if (name.length > FIELD_LIMITS.name.max) errors.name = `Name must be ${FIELD_LIMITS.name.max} characters or fewer.`;

  if (!rollNumber) errors.rollNumber = 'Roll number is required.';
  else if (!ROLL_RE.test(rollNumber)) errors.rollNumber = `Use ${FIELD_LIMITS.rollNumber.min}–${FIELD_LIMITS.rollNumber.max} letters/numbers with no spaces.`;

  if (!['1', '2', '3', '4'].includes(year)) errors.year = 'Select your current year (1–4).';

  if (!email) errors.email = 'Email address is required.';
  else if (email.length > FIELD_LIMITS.email.max) errors.email = `Email must be ${FIELD_LIMITS.email.max} characters or fewer.`;
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!phone) errors.phone = 'Mobile number is required.';
  else if (!PHONE_RE.test(phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';

  return errors;
}

export function sanitizeParticipantForApi(p) {
  return {
    name: String(p?.name || '').replace(/\s+/g, ' ').trim().slice(0, FIELD_LIMITS.name.max),
    rollNumber: String(p?.rollNumber || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, FIELD_LIMITS.rollNumber.max),
    year: Number(p?.year) || 0,
    email: String(p?.email || '').trim().toLowerCase().slice(0, FIELD_LIMITS.email.max),
    phone: String(p?.phone || '').replace(/\D/g, '').slice(-FIELD_LIMITS.phone.max),
  };
}

/**
 * Plays a crisp, brief dual-tone notification chime using the Web Audio API.
 * Gracefully no-ops if audio is blocked or unsupported.
 */
export function playPaymentAlertSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const tones = [
      { freq: 660, start: 0, dur: 0.14 },
      { freq: 880, start: 0.16, dur: 0.2 },
    ];
    for (const tone of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tone.freq, now + tone.start);
      gain.gain.setValueAtTime(0.001, now + tone.start);
      gain.gain.exponentialRampToValueAtTime(0.16, now + tone.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + tone.start + tone.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + tone.start);
      osc.stop(now + tone.start + tone.dur + 0.02);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch {
    /* ignore audio failures */
  }
}

/**
 * Vibrates supported mobile devices (Android Chrome, etc.) for ~3.6 seconds.
 * Gracefully no-ops on devices/browsers without the Vibration API.
 */
export function triggerPaymentVibration() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      // Total duration: ~3.6s pulsed pattern for unmistakable alert feedback
      navigator.vibrate([400, 150, 400, 150, 400, 150, 400, 150, 400, 150, 400, 150, 350]);
    }
  } catch {
    /* ignore unsupported / blocked vibration */
  }
}

export function stopPaymentVibration() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {
    /* ignore */
  }
}

export function syncDraftToServer(payload, keepalive = false) {
  try {
    fetch(EDGE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: APP_CONFIG.SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ action: 'sync', ...payload }),
      keepalive,
    }).catch(() => {
      /* silent network ignore */
    });
  } catch {
    /* ignore */
  }
}

export async function submitCyberRegistration(payload) {
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: APP_CONFIG.SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ action: 'submit', ...payload }),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an unexpected server response. Please try again.');
  }

  if (!response.ok || !data?.ok) {
    const err = new Error(data?.message || 'Could not complete registration. Please try again.');
    err.code = data?.code || `HTTP_${response.status}`;
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function lookupRegistrationStatus(registrationCode) {
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: APP_CONFIG.SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({
      action: 'status',
      registrationCode: String(registrationCode || '').trim().toUpperCase(),
    }),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new Error('Could not read status response. Please try again.');
  }

  if (!response.ok || !data?.ok) {
    const err = new Error(data?.message || 'Status lookup failed. Please try again.');
    err.code = data?.code || `HTTP_${response.status}`;
    throw err;
  }

  return data.registration;
}
