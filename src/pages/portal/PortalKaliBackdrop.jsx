import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { KALI_BODY_PATH, KALI_CREST, KALI_WING_LOWER, KALI_WING_MID } from './kaliPaths';

/**
 * Centered spotlight-illuminated Kali Linux dragon backdrop (desktop only).
 * When scrolling past the Hero, individual dragon parts converge smoothly
 * from both left and right sides to assemble right in the center spotlight.
 */
export default function PortalKaliBackdrop() {
  const location = useLocation();
  const isHome = location.pathname === '/cyber-security' || location.pathname === '/cyber-security/';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth <= 900) {
        setVisible(false);
        return;
      }
      if (!isHome) {
        setVisible(true);
        return;
      }
      const hero = document.querySelector('.portal-hero');
      const threshold = hero ? hero.offsetHeight * 0.58 : window.innerHeight * 0.58;
      setVisible(window.scrollY > threshold);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isHome]);

  return (
    <div
      className={`portal-kali-backdrop${visible ? ' is-visible' : ''}`}
      aria-hidden="true"
    >
      <div className="portal-kali-spotlight" />
      <svg viewBox="0 0 326 245" className="portal-kali-backdrop-svg">
        <defs>
          <filter id="kaliBackdropGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g fill="#ffffff" filter="url(#kaliBackdropGlow)">
          <path d={KALI_WING_MID} className="kali-part kali-part--left-1" />
          <path d={KALI_WING_LOWER} className="kali-part kali-part--left-2" />
          <path d={KALI_BODY_PATH} className="kali-part kali-part--right-1" />
          <path d={KALI_CREST} className="kali-part kali-part--right-2" />
        </g>
      </svg>
    </div>
  );
}
