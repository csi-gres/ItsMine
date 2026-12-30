import { useCallback, useEffect, useRef, useState } from 'react';
import { TURNSTILE_SITE_KEY } from '../../lib/cyberRegistration';

const SCRIPT_ID = 'cf-turnstile-script';
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TOKEN_MAX_AGE_MS = 4 * 60 * 1000; // Refresh proactively before Cloudflare's 5-min expiry

function loadTurnstileScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.turnstile?.render) return Promise.resolve(window.turnstile);

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile), { once: true });
      existing.addEventListener('error', () => reject(new Error('Turnstile failed to load')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile?.render) resolve(window.turnstile);
      else reject(new Error('Turnstile API unavailable'));
    };
    script.onerror = () => reject(new Error('Turnstile failed to load'));
    document.head.appendChild(script);
  });
}

export default function TurnstileWidget({ onToken, refreshTrigger = 0, action = 'cyber_register_submit' }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenIssuedAtRef = useRef(0);
  const [status, setStatus] = useState(TURNSTILE_SITE_KEY ? 'loading' : 'unconfigured');
  const [statusMsg, setStatusMsg] = useState('');

  const handleReset = useCallback((reason = '') => {
    onToken('');
    tokenIssuedAtRef.current = 0;
    if (window.turnstile && widgetIdRef.current !== null) {
      try {
        setStatus('refreshing');
        setStatusMsg(reason || 'Refreshing verification...');
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        setStatus('error');
        setStatusMsg('Could not refresh captcha. Reload the page to try again.');
      }
    }
  }, [onToken]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return undefined;
    let active = true;

    loadTurnstileScript()
      .then((turnstile) => {
        if (!active || !containerRef.current || widgetIdRef.current !== null) return;
        setStatus('ready');
        setStatusMsg('');

        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          theme: 'dark',
          size: 'normal',
          'refresh-expired': 'auto',
          callback: (token) => {
            if (!active) return;
            tokenIssuedAtRef.current = Date.now();
            setStatus('verified');
            setStatusMsg('Human verification complete.');
            onToken(token);
          },
          'expired-callback': () => {
            if (!active) return;
            tokenIssuedAtRef.current = 0;
            onToken('');
            setStatus('expired');
            setStatusMsg('Captcha expired — refreshing automatically.');
            handleReset('Captcha expired — refreshing automatically.');
          },
          'error-callback': () => {
            if (!active) return;
            tokenIssuedAtRef.current = 0;
            onToken('');
            setStatus('error');
            setStatusMsg('Verification check could not complete. Click Refresh Captcha below.');
          },
        });
      })
      .catch(() => {
        if (!active) return;
        setStatus('error');
        setStatusMsg('Could not load Cloudflare Turnstile. Check your internet or ad-blocker.');
      });

    return () => {
      active = false;
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
        widgetIdRef.current = null;
      }
    };
  }, [action, handleReset, onToken]);

  // Parent-triggered refresh (e.g. after failed submit or captcha expiry from server)
  useEffect(() => {
    if (refreshTrigger === 0 || !TURNSTILE_SITE_KEY) return;
    handleReset('Refreshing security verification...');
  }, [refreshTrigger, handleReset]);

  // Auto-refresh token when returning from college payment portal if stale
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return undefined;
    const checkFreshness = () => {
      if (document.visibilityState !== 'visible') return;
      if (tokenIssuedAtRef.current > 0 && Date.now() - tokenIssuedAtRef.current > TOKEN_MAX_AGE_MS) {
        handleReset('Refreshing captcha after returning from payment...');
      }
    };
    const interval = window.setInterval(checkFreshness, 30_000);
    document.addEventListener('visibilitychange', checkFreshness);
    window.addEventListener('focus', checkFreshness);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', checkFreshness);
      window.removeEventListener('focus', checkFreshness);
    };
  }, [handleReset]);

  if (!TURNSTILE_SITE_KEY) {
    return (
      <div className="reg-captcha-box reg-captcha-box--warn" role="alert">
        <i className="fa-solid fa-shield-halved" aria-hidden="true" />
        <div>
          <strong>Cloudflare Turnstile Key Not Set</strong>
          <p>Add <code>VITE_TURNSTILE_SITE_KEY</code> to your <code>.env.local</code> file to enable human verification before submitting.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reg-captcha-wrap">
      <div className="reg-captcha-head">
        <span>Human Verification (Cloudflare Turnstile)</span>
        <button type="button" className="reg-captcha-refresh" onClick={() => handleReset('Captcha refreshed. Please verify again.')}>
          <i className="fa-solid fa-rotate-right" aria-hidden="true" />
          Refresh Captcha
        </button>
      </div>
      <div className="reg-captcha-slot" ref={containerRef} />
      {statusMsg && (
        <p className={`reg-captcha-status reg-captcha-status--${status}`} role="status">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
