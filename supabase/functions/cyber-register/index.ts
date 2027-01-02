// =====================================================================
// CSI GRIET — Supabase Edge Function: `cyber-register`
// Handles BOTH:
//   • action: 'sync'   -> upserts incomplete draft state (rate-limited)
//   • action: 'submit' -> verifies Cloudflare Turnstile server-side,
//                         validates all fields & constraints, then
//                         atomically inserts completed registration and
//                         removes the draft row via RPC.
//
// Required Edge Function Secrets:
//   SUPABASE_URL               (auto-injected by Supabase)
//   SUPABASE_SERVICE_ROLE_KEY  (auto-injected by Supabase)
//   TURNSTILE_SECRET_KEY       (Cloudflare Turnstile Secret Key)
//
// Optional Secrets (strongly recommended in production):
//   ALLOWED_ORIGINS            (comma-separated origins, e.g.
//                               "https://csi.griet.ac.in,https://your-site.vercel.app")
//   TURNSTILE_ALLOWED_HOSTNAMES (comma-separated hostnames, e.g.
//                               "csi.griet.ac.in,your-site.vercel.app")
//   IP_HASH_SALT               (random string for hashing client IPs)
// =====================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const MAX_BODY_BYTES = 16_384; // 16 KB hard limit
const MIN_DWELL_MS = 4_000;    // Anti-bot minimum form interaction time
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_EXPECTED_ACTION = 'cyber_register_submit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9][0-9]{9}$/;
const ROLL_RE = /^[A-Za-z0-9]{6,18}$/;
const REF_RE = /^[A-Za-z0-9/_-]{6,64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const REG_CODE_RE = /^CSI-CYB-[A-Z0-9]{4,12}$/;

function parseList(raw: string | undefined): string[] {
  return (raw || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function getCorsHeaders(origin: string | null, allowedOrigins: string[]) {
  const normalized = (origin || '').toLowerCase();
  const isLocal = normalized.startsWith('http://localhost:') || normalized.startsWith('http://127.0.0.1:');
  const isAllowed =
    allowedOrigins.length === 0
      ? true
      : allowedOrigins.includes(normalized) || isLocal;

  const allowOrigin = isAllowed && origin ? origin : allowedOrigins[0] || '*';
  return {
    allowed: isAllowed || !origin,
    headers: {
      'Access-Control-Allow-Origin': allowOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Type': 'application/json; charset=utf-8',
    },
  };
}

function json(body: Record<string, unknown>, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers });
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface ParticipantInput {
  name: string;
  rollNumber: string;
  year: number;
  email: string;
  phone: string;
}

function sanitizeParticipant(raw: unknown, strict: boolean): { value?: ParticipantInput; error?: string } {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const name = String(obj.name ?? '').replace(/\s+/g, ' ').trim();
  const rollNumber = String(obj.rollNumber ?? '').replace(/\s+/g, '').toUpperCase();
  const yearNum = Number(obj.year);
  const email = String(obj.email ?? '').trim().toLowerCase();
  const phone = String(obj.phone ?? '').replace(/\D/g, '').slice(-10);

  if (strict) {
    if (name.length < 2 || name.length > 60) {
      return { error: 'Enter a valid full name (2–60 characters).' };
    }
    if (!ROLL_RE.test(rollNumber)) {
      return { error: 'Enter a valid alphanumeric roll number (6–18 characters).' };
    }
    if (![1, 2, 3, 4].includes(yearNum)) {
      return { error: 'Select a valid year (1, 2, 3, or 4).' };
    }
    if (email.length > 100 || !EMAIL_RE.test(email)) {
      return { error: 'Enter a valid email address (max 100 characters).' };
    }
    if (!PHONE_RE.test(phone)) {
      return { error: 'Enter a valid 10-digit Indian mobile number.' };
    }
  }

  return {
    value: {
      name: name.slice(0, 60),
      rollNumber: rollNumber.slice(0, 18),
      year: [1, 2, 3, 4].includes(yearNum) ? yearNum : 0,
      email: email.slice(0, 100),
      phone: phone.slice(0, 10),
    },
  };
}

async function verifyTurnstile(
  token: string,
  secret: string,
  remoteIp: string | null,
  allowedHostnames: string[],
): Promise<{ ok: boolean; code?: string; message?: string }> {
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (remoteIp) form.set('remoteip', remoteIp);

  const res = await fetch(TURNSTILE_VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  if (!res.ok) {
    return {
      ok: false,
      code: 'CAPTCHA_SERVICE_ERROR',
      message: 'Captcha verification service is temporarily unavailable. Please try again.',
    };
  }

  const result = (await res.json()) as {
    success?: boolean;
    action?: string;
    hostname?: string;
    'error-codes'?: string[];
  };

  if (!result.success) {
    const codes = result['error-codes'] || [];
    if (codes.includes('timeout-or-duplicate')) {
      return {
        ok: false,
        code: 'CAPTCHA_EXPIRED',
        message: 'Security verification expired or was already used. Please refresh the captcha and submit again.',
      };
    }
    return {
      ok: false,
      code: 'CAPTCHA_FAILED',
      message: 'Human verification failed. Please complete the captcha again and retry.',
    };
  }

  if (result.action && result.action !== TURNSTILE_EXPECTED_ACTION) {
    return {
      ok: false,
      code: 'CAPTCHA_ACTION_MISMATCH',
      message: 'Security verification mismatch. Please refresh the page and try again.',
    };
  }

  if (allowedHostnames.length > 0 && result.hostname) {
    const host = result.hostname.toLowerCase();
    const isLocalHost = host === 'localhost' || host === '127.0.0.1';
    if (!isLocalHost && !allowedHostnames.includes(host)) {
      console.warn('Turnstile hostname rejected:', { host, allowedHostnames });
      return {
        ok: false,
        code: 'CAPTCHA_HOSTNAME_INVALID',
        message: 'Security verification origin mismatch. Please use the official registration portal.',
      };
    }
  }

  return { ok: true };
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const allowedOrigins = parseList(Deno.env.get('ALLOWED_ORIGINS'));
  const allowedHostnames = parseList(Deno.env.get('TURNSTILE_ALLOWED_HOSTNAMES'));
  const cors = getCorsHeaders(origin, allowedOrigins);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors.headers });
  }

  if (req.method !== 'POST') {
    return json({ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Only POST requests are accepted.' }, 405, cors.headers);
  }

  if (!cors.allowed) {
    return json({ ok: false, code: 'FORBIDDEN_ORIGIN', message: 'Request origin is not permitted.' }, 403, cors.headers);
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Submission payload is too large.' }, 413, cors.headers);
  }

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Submission payload is too large.' }, 413, cors.headers);
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, code: 'INVALID_JSON', message: 'Invalid request payload.' }, 400, cors.headers);
  }

  // Honeypot trap — silently reject bots filling hidden fields
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return json({ ok: false, code: 'BOT_DETECTED', message: 'Verification failed. Please contact the support team.' }, 400, cors.headers);
  }

  const action = String(body.action || '');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
  const ipHashSalt = Deno.env.get('IP_HASH_SALT') || 'csi-griet-cyber-2026';

  if (!['sync', 'submit', 'status'].includes(action)) {
    return json({ ok: false, code: 'INVALID_ACTION', message: 'Unsupported action.' }, 400, cors.headers);
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ ok: false, code: 'SERVER_CONFIG_ERROR', message: 'Server configuration is incomplete. Please contact support.' }, 500, cors.headers);
  }

  const sbAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const clientIp =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    null;
  const userAgent = (req.headers.get('user-agent') || '').slice(0, 240);
  const ipHash = clientIp ? await sha256Hex(`${ipHashSalt}:${clientIp}`) : null;

  // -------------------- STATUS VERIFICATION LOOKUP --------------------
  if (action === 'status') {
    const rateKey = `status:ip:${ipHash || 'anon'}`;
    const { data: statusAllowed } = await sbAdmin.rpc('check_cyber_rate_limit', {
      p_bucket_key: rateKey,
      p_window_seconds: 600,
      p_max_hits: 30,
    });
    if (statusAllowed === false) {
      return json(
        {
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Too many status checks. Please wait a few minutes and try again.',
        },
        429,
        cors.headers,
      );
    }

    const regCode = String(body.registrationCode || '').trim().toUpperCase();
    if (!REG_CODE_RE.test(regCode)) {
      return json(
        {
          ok: false,
          code: 'INVALID_REG_CODE',
          message: 'Enter a valid Registration Code (format: CSI-CYB-XXXXXX).',
        },
        400,
        cors.headers,
      );
    }

    const { data: record, error: statusErr } = await sbAdmin.rpc('check_cyber_registration_status', {
      p_registration_code: regCode,
    });

    if (statusErr) {
      console.error('check_cyber_registration_status failed:', statusErr.message);
      return json(
        {
          ok: false,
          code: 'DATABASE_ERROR',
          message: 'Could not check status right now. Please try again shortly.',
        },
        500,
        cors.headers,
      );
    }

    if (!record) {
      return json(
        {
          ok: false,
          code: 'NOT_FOUND',
          message: 'No registration found with that code. Check your Acknowledgement PDF or contact the support team.',
        },
        404,
        cors.headers,
      );
    }

    return json({ ok: true, registration: record }, 200, cors.headers);
  }

  const sessionId = String(body.sessionId || '');
  const passCount = Number(body.passCount);

  if (!UUID_RE.test(sessionId)) {
    return json({ ok: false, code: 'INVALID_SESSION', message: 'Invalid registration session. Please refresh and try again.' }, 400, cors.headers);
  }
  if (![1, 3].includes(passCount)) {
    return json({ ok: false, code: 'INVALID_PASS_COUNT', message: 'Choose either Single Pass (1 Person) or Bulk Pack (3 Passes).' }, 400, cors.headers);
  }

  // Rate-limiting per hashed IP (fallback to sessionId when IP header missing)
  const rateSubject = ipHash || `sid:${sessionId}`;

  if (action === 'sync') {
    const { data: allowedIp, error: syncIpErr } = await sbAdmin.rpc('check_cyber_rate_limit', {
      p_bucket_key: `sync:ip:${rateSubject}`,
      p_window_seconds: 600,
      p_max_hits: 60,
    });
    const { data: allowedSession, error: syncSidErr } = await sbAdmin.rpc('check_cyber_rate_limit', {
      p_bucket_key: `sync:sid:${sessionId}`,
      p_window_seconds: 600,
      p_max_hits: 40,
    });
    if (syncIpErr || syncSidErr || allowedIp === false || allowedSession === false) {
      return json({ ok: true }, 200, cors.headers);
    }

    const rawParticipants = Array.isArray(body.participants) ? body.participants.slice(0, passCount) : [];
    const cleaned = rawParticipants.map((p) => sanitizeParticipant(p, false).value!).filter(Boolean);
    const first = cleaned[0];

    // Only persist once at least one meaningful identifier is present
    const hasSignal = cleaned.some(
      (p) => p.name.length >= 2 || p.rollNumber.length >= 3 || p.email.length >= 5 || p.phone.length >= 7,
    );
    if (!hasSignal) {
      return json({ ok: true }, 200, cors.headers);
    }

    const paymentRefRaw = String(body.paymentReference ?? '').trim().slice(0, 64);

    // Do not recreate a draft if session already finalized
    const { data: existingCompleted } = await sbAdmin
      .from('cyber_registrations')
      .select('id')
      .eq('session_id', sessionId)
      .maybeSingle();
    if (existingCompleted) {
      return json({ ok: true }, 200, cors.headers);
    }

    await sbAdmin.from('cyber_registration_drafts').upsert(
      {
        session_id: sessionId,
        pass_count: passCount,
        current_step: String(body.currentStep ?? '').slice(0, 40),
        primary_name: first?.name || null,
        primary_email: first?.email || null,
        primary_phone: first?.phone || null,
        participants: cleaned,
        payment_reference: paymentRefRaw || null,
        payment_link_clicked: Boolean(body.paymentLinkClicked),
        source_ip_hash: ipHash,
        user_agent: userAgent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_id' },
    );

    return json({ ok: true }, 200, cors.headers);
  }

  // -------------------- FINAL SUBMIT --------------------
  if (!turnstileSecret) {
    return json(
      {
        ok: false,
        code: 'CAPTCHA_NOT_CONFIGURED',
        message: 'Server security verification is not configured yet. Please contact the support team.',
      },
      503,
      cors.headers,
    );
  }

  // Strict submit rate limit: max 10 submit attempts per 10 min per IP, 6 per session
  const { data: submitAllowedIp, error: rateIpErr } = await sbAdmin.rpc('check_cyber_rate_limit', {
    p_bucket_key: `submit:ip:${rateSubject}`,
    p_window_seconds: 600,
    p_max_hits: 10,
  });
  const { data: submitAllowedSid, error: rateSidErr } = await sbAdmin.rpc('check_cyber_rate_limit', {
    p_bucket_key: `submit:sid:${sessionId}`,
    p_window_seconds: 600,
    p_max_hits: 6,
  });
  if (rateIpErr || rateSidErr) {
    console.error('Rate limit RPC failed:', rateIpErr?.message || rateSidErr?.message);
    return json(
      {
        ok: false,
        code: 'SERVER_CONFIG_ERROR',
        message: 'Registration database is not ready yet. Please contact the support team.',
      },
      500,
      cors.headers,
    );
  }
  if (submitAllowedIp === false || submitAllowedSid === false) {
    return json(
      {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many submission attempts. Please wait a few minutes or contact the support team.',
      },
      429,
      cors.headers,
    );
  }

  // Mandatory dwell-time anti-bot check (reject missing/zero/future timestamps)
  const startedAt = Number(body.startedAt);
  const nowMs = Date.now();
  if (!Number.isFinite(startedAt) || startedAt <= 0 || startedAt > nowMs + 30_000 || nowMs - startedAt < MIN_DWELL_MS) {
    return json(
      {
        ok: false,
        code: 'SUBMIT_TOO_FAST',
        message: 'Please review your details for a moment before submitting.',
      },
      400,
      cors.headers,
    );
  }

  // Validate Cloudflare Turnstile token server-side FIRST
  const captchaToken = String(body.captchaToken || '').trim();
  if (!captchaToken || captchaToken.length > 4096) {
    return json(
      {
        ok: false,
        code: 'CAPTCHA_REQUIRED',
        message: 'Please complete the human verification captcha before submitting.',
      },
      400,
      cors.headers,
    );
  }

  const captchaCheck = await verifyTurnstile(captchaToken, turnstileSecret, clientIp, allowedHostnames);
  if (!captchaCheck.ok) {
    return json(
      {
        ok: false,
        code: captchaCheck.code,
        message: captchaCheck.message,
      },
      403,
      cors.headers,
    );
  }

  // Validate solo rule acknowledgement
  if (body.ackSoloRule !== true) {
    return json(
      {
        ok: false,
        code: 'SOLO_ACK_REQUIRED',
        message: 'Please confirm that Day 3 Mini Cyber Competition is solo participation only.',
      },
      400,
      cors.headers,
    );
  }

  // Validate payment reference number
  const paymentReference = String(body.paymentReference || '').trim();
  if (!REF_RE.test(paymentReference)) {
    return json(
      {
        ok: false,
        code: 'INVALID_PAYMENT_REF',
        message: 'Enter a valid payment Reference / Transaction Number (6–64 alphanumeric characters).',
      },
      400,
      cors.headers,
    );
  }

  // Validate all participants strictly & reject duplicates within the same booking
  const rawParticipants = Array.isArray(body.participants) ? body.participants : [];
  if (rawParticipants.length !== passCount) {
    return json(
      {
        ok: false,
        code: 'INVALID_PARTICIPANTS',
        message: `Please provide complete details for all ${passCount} participant${passCount > 1 ? 's' : ''}.`,
      },
      400,
      cors.headers,
    );
  }

  const participants: ParticipantInput[] = [];
  const seenRolls = new Set<string>();

  for (let i = 0; i < rawParticipants.length; i += 1) {
    const check = sanitizeParticipant(rawParticipants[i], true);
    if (check.error || !check.value) {
      return json(
        {
          ok: false,
          code: 'INVALID_PARTICIPANT_FIELD',
          message: `Participant ${i + 1}: ${check.error}`,
        },
        400,
        cors.headers,
      );
    }
    if (seenRolls.has(check.value.rollNumber)) {
      return json(
        {
          ok: false,
          code: 'DUPLICATE_ROLL_IN_FORM',
          message: `Duplicate roll number ${check.value.rollNumber} found inside the same booking. Each participant must be unique.`,
        },
        400,
        cors.headers,
      );
    }
    seenRolls.add(check.value.rollNumber);
    participants.push(check.value);
  }

  // Derive amount strictly server-side (never trust client price)
  const amountInr = passCount === 1 ? 250 : 600;

  // Atomically insert registration + participants and delete draft
  const { data: finalized, error: rpcError } = await sbAdmin.rpc('finalize_cyber_registration', {
    p_session_id: sessionId,
    p_pass_count: passCount,
    p_amount_inr: amountInr,
    p_payment_reference: paymentReference,
    p_participants: participants,
    p_ack_solo_rule: true,
    p_source_ip_hash: ipHash,
    p_user_agent: userAgent,
  });

  if (rpcError) {
    const msg = rpcError.message || '';
    if (msg.includes('DUPLICATE_PAYMENT_REF')) {
      return json(
        {
          ok: false,
          code: 'DUPLICATE_PAYMENT_REF',
          message: 'This Payment Reference / Transaction Number has already been submitted. Double-check your receipt or contact support.',
        },
        409,
        cors.headers,
      );
    }
    if (msg.includes('DUPLICATE_ROLL:')) {
      const roll = msg.split('DUPLICATE_ROLL:')[1]?.trim() || '';
      return json(
        {
          ok: false,
          code: 'DUPLICATE_ROLL',
          message: `Roll number ${roll} is already registered. If this is an error, please contact the support team.`,
        },
        409,
        cors.headers,
      );
    }
    console.error('finalize_cyber_registration failed:', msg);
    return json(
      {
        ok: false,
        code: 'DATABASE_ERROR',
        message: 'Could not save your registration right now. Please try again or contact the support team.',
      },
      500,
      cors.headers,
    );
  }

  const out = finalized as { registration_code: string; created_at: string };

  return json(
    {
      ok: true,
      registrationCode: out.registration_code,
      passCount,
      amountInr,
      createdAt: out.created_at,
    },
    200,
    cors.headers,
  );
});
