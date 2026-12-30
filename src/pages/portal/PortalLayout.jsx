import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { asset } from '../../lib/asset';
import { sb } from '../../lib/supabase';
import CyberBgCanvas from './CyberBgCanvas';
import './portal.css';

const DEFAULT_NOTICE = {
  message: 'Registrations Open — Cyber Security Workshop (Jan 20, 21, 22) · Solo Mini Competition · Prizes worth ₹3,000',
  link_label: 'Register Now',
  link_url: '',
};

function PortalAnnouncementBar() {
  const [notice, setNotice] = useState(DEFAULT_NOTICE);

  useEffect(() => {
    let active = true;
    sb.from('site_announcements')
      .select('message,link_label,link_url')
      .eq('is_active', true)
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active && data?.message?.trim()) {
          setNotice({
            message: data.message.trim(),
            link_label: data.link_label || 'Register Now',
            link_url: data.link_url || '',
          });
        }
      })
      .catch(() => {
        /* keep default event notification */
      });
    return () => { active = false; };
  }, []);

  return (
    <aside className="portal-announcement" aria-label="Event notification">
      <div className="portal-announcement-inner">
        <div className="portal-announcement-message" aria-live="polite">
          <span className="portal-announcement-badge">
            <span className="portal-announcement-blink" aria-hidden="true" />
            LIVE
          </span>
          <span className="portal-announcement-text">{notice.message}</span>
        </div>
        <Link to="/event-portal/register" className="portal-announcement-link">
          <span>{notice.link_label || 'Register Now'}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

function PortalNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const scrollToSection = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== '/event-portal') {
      navigate('/event-portal', { state: { scrollTo: sectionId } });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PortalAnnouncementBar />
      <nav className="portal-nav" aria-label="Event portal navigation">
        <Link to="/event-portal" className="portal-brand" onClick={() => setMenuOpen(false)}>
          <span className="portal-brand-logos">
            <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" />
            <img src={asset('/assets/images/csi-logo.png')} alt="CSI GRIET" />
          </span>
          <span className="portal-brand-text">
            <span className="portal-brand-title">Computer Society of India</span>
            <span className="portal-brand-sub">GRIET Deemed to be University</span>
          </span>
        </Link>

        <ul className="portal-nav-links">
          <li>
            <Link
              to="/event-portal"
              className={`portal-nav-link${location.pathname === '/event-portal' ? ' is-active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('details')}>
              Event Details
            </button>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('fees')}>
              Passes &amp; Fees
            </button>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('previous-events')}>
              Previous Events
            </button>
          </li>
          <li>
            <Link
              to="/event-portal/status"
              className={`portal-nav-link${location.pathname === '/event-portal/status' ? ' is-active' : ''}`}
            >
              Verify Status
            </Link>
          </li>
          <li>
            <Link to="/" className="portal-nav-link portal-nav-back">
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />
              CSI Site
            </Link>
          </li>
          <li>
            <Link to="/event-portal/register" className="portal-pill-cta">
              Register Now
            </Link>
          </li>
        </ul>

        <button
          type="button"
          className={`portal-hamburger${menuOpen ? ' open' : ''}`}
          aria-label={menuOpen ? 'Close portal menu' : 'Open portal menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span /><span /><span />
        </button>
      </nav>

      <div className={`portal-mobile-menu${menuOpen ? ' open' : ''}`} aria-hidden={!menuOpen}>
        <div className="portal-mobile-links">
          <Link to="/event-portal" onClick={() => setMenuOpen(false)}>
            <span>Home</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
          <button type="button" onClick={() => scrollToSection('details')}>
            <span>Event Details</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scrollToSection('fees')}>
            <span>Passes &amp; Fees</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scrollToSection('previous-events')}>
            <span>Previous Events</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
          <Link to="/event-portal/status" onClick={() => setMenuOpen(false)}>
            <span>Verify Status</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
          <Link to="/" onClick={() => setMenuOpen(false)}>
            <span>Back to CSI GRIET</span><i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
          </Link>
          <Link to="/event-portal/register" className="portal-pill-cta" onClick={() => setMenuOpen(false)}>
            Register Now
          </Link>
        </div>
        <div style={{ color: '#737373', fontSize: '0.7rem', letterSpacing: '0.16em', textTransform: 'uppercase', textAlign: 'center' }}>
          OWASP · PENTESTING · KALI LINUX
        </div>
      </div>
    </>
  );
}

function PortalFooter() {
  const navigate = useNavigate();
  const location = useLocation();

  const jump = (sectionId) => {
    if (location.pathname !== '/event-portal') {
      navigate('/event-portal', { state: { scrollTo: sectionId } });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="portal-footer">
      <div className="portal-container">
        <div className="portal-footer-grid">
          <div className="portal-footer-col">
            <div className="portal-brand" style={{ marginBottom: 14 }}>
              <span className="portal-brand-logos">
                <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" />
                <img src={asset('/assets/images/csi-logo.png')} alt="CSI GRIET" />
              </span>
              <span className="portal-brand-text">
                <span className="portal-brand-title">Computer Society of India</span>
                <span className="portal-brand-sub">GRIET Deemed to be University</span>
              </span>
            </div>
            <p style={{ maxWidth: 380, fontSize: '0.88rem', lineHeight: 1.65, color: '#a3a3a3' }}>
              Official Event Registration Portal for the 3-day Cyber Security Workshop
              (OWASP | Pentesting | Kali Linux) · Jan 20, 21 &amp; 22 · Bachupally, Hyderabad — 500090.
            </p>
          </div>

          <div className="portal-footer-col">
            <h4>Portal</h4>
            <div className="portal-footer-links">
              <Link to="/event-portal">Home</Link>
              <button type="button" onClick={() => jump('details')}>Event Details</button>
              <button type="button" onClick={() => jump('fees')}>Passes &amp; Fees</button>
              <button type="button" onClick={() => jump('previous-events')}>Previous Events</button>
              <Link to="/event-portal/status">Verify Status</Link>
              <Link to="/event-portal/register">Register Now</Link>
            </div>
          </div>

          <div className="portal-footer-col">
            <h4>Contact Support Team</h4>
            <div className="portal-footer-links">
              <a href="tel:+919912576361">Umesh Chandran Yenugula · +91 99125 76361</a>
              <a href="tel:+919059019959">Sai Hansika Rapuru · +91 90590 19959</a>
              <a href="mailto:csigriet2023@gmail.com">csigriet2023@gmail.com</a>
              <Link to="/"><i className="fa-solid fa-arrow-left" style={{ marginRight: 6 }} />Return to Main CSI Site</Link>
            </div>
          </div>
        </div>

        <div className="portal-footer-bottom">
          <span>&copy; {new Date().getFullYear()} CSI GRIET Event Registration Portal. All rights reserved.</span>
          <span>Need help? Contact Support Team — <a href="tel:+919912576361">+91 99125 76361</a></span>
        </div>
      </div>
    </footer>
  );
}

export default function PortalLayout() {
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.add('portal-mode');
    document.body.classList.add('portal-mode');
    return () => {
      document.documentElement.classList.remove('portal-mode');
      document.body.classList.remove('portal-mode');
    };
  }, []);

  useEffect(() => {
    if (location.state?.scrollTo) return;
    window.scrollTo(0, 0);
  }, [location.pathname, location.state]);

  return (
    <div className="portal-shell">
      <div className="portal-cyber-bg" aria-hidden="true" />
      <CyberBgCanvas />
      <PortalNav />
      <main className="portal-main">
        <Outlet />
      </main>
      <PortalFooter />
    </div>
  );
}
