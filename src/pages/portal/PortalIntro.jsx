import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { KALI_BODY_PATH, KALI_CREST, KALI_WING_LOWER, KALI_WING_MID } from './kaliPaths';

// Plays on every page load/refresh of the Event Portal landing page,
// but does NOT replay when moving between Home / Register / Status.
let introPlayedThisPageLoad = false;

export default function PortalIntro() {
  const location = useLocation();
  const [phase, setPhase] = useState(() => {
    if (introPlayedThisPageLoad) return 'done';
    if (location.pathname !== '/cyber-security' && location.pathname !== '/cyber-security/') {
      return 'done';
    }
    return 'enter';
  });

  useEffect(() => {
    if (phase === 'done') return undefined;
    introPlayedThisPageLoad = true;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = phase === 'enter'
      ? window.setTimeout(() => setPhase('exit'), 3650)
      : window.setTimeout(() => setPhase('done'), 750);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`portal-intro${phase === 'exit' ? ' is-exit' : ''}`}
      role="presentation"
      onClick={() => setPhase('done')}
    >
      <div className="portal-intro-ambient" aria-hidden="true" />
      <div className="portal-intro-inner">
        <div className="portal-intro-svg-wrap">
          <svg
            viewBox="0 0 326 245"
            className="portal-kali-svg"
            aria-label="Kali Linux dragon animation"
            role="img"
          >
            <defs>
              <filter id="kaliGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="kaliShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.72)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <clipPath id="kaliDragonClip">
                <path d={KALI_BODY_PATH} />
                <path d={KALI_WING_MID} />
                <path d={KALI_WING_LOWER} />
                <path d={KALI_CREST} />
              </clipPath>
            </defs>

            {/* Continuous glowing white vector stroke trace -> solid fill */}
            <g filter="url(#kaliGlow)">
              <path d={KALI_WING_MID} pathLength="1" className="kali-path kali-wing-mid" />
              <path d={KALI_WING_LOWER} pathLength="1" className="kali-path kali-wing-lower" />
              <path d={KALI_CREST} pathLength="1" className="kali-path kali-crest" />
              <path d={KALI_BODY_PATH} pathLength="1" className="kali-path kali-body" />
            </g>

            {/* Smooth diagonal sheen sweep across the filled dragon */}
            <g clipPath="url(#kaliDragonClip)">
              <rect
                x="-120"
                y="0"
                width="95"
                height="245"
                fill="url(#kaliShimmer)"
                className="kali-sheen-bar"
                transform="skewX(-18)"
              />
            </g>
          </svg>
        </div>

        <div className="portal-intro-meta">
          <span className="portal-intro-title">CYBERXPLORE</span>
          <span className="portal-intro-sub">The Art of Breaking the Defense</span>
          <span className="portal-intro-line" aria-hidden="true" />
        </div>
      </div>
      <span className="portal-intro-skip">Tap to skip</span>
    </div>
  );
}
