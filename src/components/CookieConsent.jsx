import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function getConsent() {
  const match = document.cookie.match(/(?:^|; )csi_cookie_consent=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function saveConsent(choice) {
  const expires = new Date(Date.now() + 180 * 864e5).toUTCString();
  document.cookie = `csi_cookie_consent=${encodeURIComponent(choice)}; expires=${expires}; path=/; SameSite=Lax`;
}

export default function CookieConsent() {
  const [choice, setChoice] = useState(getConsent);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (choice) return undefined;
    const timer = window.setTimeout(() => setBannerOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, [choice]);

  const choose = (value) => {
    saveConsent(value);
    setChoice(value);
    setBannerOpen(false);
    setModalOpen(false);
  };

  return (
    <>
      {bannerOpen && (
        <div className="cookie-banner show" role="dialog" aria-live="polite" aria-label="Cookie consent">
          <div className="cookie-banner-icon"><i className="fa-solid fa-cookie-bite" /></div>
          <div className="cookie-banner-text"><strong>We use cookies.</strong><span>We use a small set of cookies to remember your preferences and keep this site running smoothly. No tracking, no ads.</span></div>
          <div className="cookie-banner-actions">
            <button type="button" className="cookie-btn cookie-btn-ghost" onClick={() => choose('rejected')}>Reject</button>
            <button type="button" className="cookie-btn cookie-btn-info" onClick={() => setModalOpen(true)}>Learn more</button>
            <button type="button" className="cookie-btn cookie-btn-accept" onClick={() => choose('accepted')}>Accept</button>
          </div>
        </div>
      )}
      <Link to="/help" className="cookie-float-btn" aria-label="Help and Documentation" title="Help"><i className="fa-solid fa-circle-question" /></Link>
      <div className={`tm-overlay cookie-modal-overlay${modalOpen ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label="Cookie information" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
        {modalOpen && (
          <div className="tm-modal cookie-modal">
            <button type="button" className="tm-close" aria-label="Close" onClick={() => setModalOpen(false)}><i className="fa-solid fa-xmark" /></button>
            <div className="cookie-modal-body">
              <div className="cookie-modal-icon"><i className="fa-solid fa-shield-halved" /></div>
              <h3>How we use cookies</h3>
              <p className="cookie-modal-lead">CSI GRIET uses a minimal set of cookies to make the site work well for you.</p>
              <ul className="cookie-modal-list">
                <li><i className="fa-solid fa-gear" /><div><strong>Essential</strong><span>Remembers your cookie choice and basic site preferences. Always on.</span></div></li>
                <li><i className="fa-solid fa-gauge-high" /><div><strong>Performance</strong><span>Caches event and team data locally so pages load instantly on repeat visits.</span></div></li>
                <li><i className="fa-solid fa-chart-simple" /><div><strong>Analytics</strong><span>Anonymous usage patterns that help us improve the site. Only active if you accept.</span></div></li>
              </ul>
              <div className="cookie-modal-actions">
                <button type="button" className="cookie-btn cookie-btn-ghost" onClick={() => choose('rejected')}>Reject all</button>
                <button type="button" className="cookie-btn cookie-btn-accept" onClick={() => choose('accepted')}>Accept all</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
