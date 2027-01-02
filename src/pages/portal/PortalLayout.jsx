import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { asset } from '../../lib/asset';
import { sb } from '../../lib/supabase';
import PortalIntro from './PortalIntro';
import PortalKaliBackdrop from './PortalKaliBackdrop';
import CyberCaseReel from './CyberCaseReel';
import './portal.css';

const DEFAULT_NOTICE = {
  message: 'Registrations Open — CyberXplore (Jan 20, 21, 22) · CTF Challenges · Mode: Solo · Prizes worth ₹3,000',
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
        <Link to="/cyber-security/student/register" className="portal-announcement-link">
          <span>{notice.link_label || 'Register Now'}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

function PortalNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(null);
  const navRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useLayoutEffect(() => {
    if (!menuOpen) return undefined;

    const updateMenuTop = () => {
      const rect = navRef.current?.getBoundingClientRect();
      if (rect) {
        setMenuTop(Math.max(0, Math.round(rect.bottom)));
      }
    };

    updateMenuTop();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMenuTop) : null;
    if (ro) {
      if (navRef.current) ro.observe(navRef.current);
      if (navRef.current?.previousElementSibling) ro.observe(navRef.current.previousElementSibling);
    }
    window.addEventListener('resize', updateMenuTop);
    window.addEventListener('orientationchange', updateMenuTop);
    window.visualViewport?.addEventListener('resize', updateMenuTop);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateMenuTop);
      window.removeEventListener('orientationchange', updateMenuTop);
      window.visualViewport?.removeEventListener('resize', updateMenuTop);
    };
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    document.documentElement.classList.toggle('portal-menu-open', menuOpen);
    return () => {
      document.body.style.overflow = '';
      document.documentElement.classList.remove('portal-menu-open');
    };
  }, [menuOpen]);

  const scrollToSection = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== '/cyber-security') {
      navigate('/cyber-security', { state: { scrollTo: sectionId } });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PortalAnnouncementBar />
      <nav ref={navRef} className="portal-nav" aria-label="Event portal navigation">
        <Link to="/cyber-security" className="portal-brand" onClick={() => setMenuOpen(false)}>
          <span className="portal-brand-logos">
            <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" />
            <img src={asset('/assets/images/csi-logo.png')} alt="CSI GRIET" />
          </span>
          <span className="portal-brand-text">
            <span className="portal-brand-title">Computer Society of India</span>
            <span className="portal-brand-sub">Gokaraju Rangaraju Institute of Engineering and Technology</span>
          </span>
        </Link>

        <ul className="portal-nav-links">
          <li>
            <Link
              to="/cyber-security"
              className={`portal-nav-link${location.pathname === '/cyber-security' ? ' is-active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('details')}>
              Details
            </button>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('fees')}>
              Passes
            </button>
          </li>
          <li>
            <button type="button" className="portal-nav-link" onClick={() => scrollToSection('previous-events')}>
              Past Events
            </button>
          </li>
          <li>
            <Link
              to="/cyber-security/status"
              className={`portal-nav-link${location.pathname === '/cyber-security/status' ? ' is-active' : ''}`}
            >
              Status
            </Link>
          </li>
          <li>
            <Link to="/" className="portal-nav-link portal-nav-back">
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />
              CSI
            </Link>
          </li>
          <li>
            <Link to="/cyber-security/student/register" className="portal-pill-cta">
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

      <div
        className={`portal-mobile-menu${menuOpen ? ' open' : ''}`}
        aria-hidden={!menuOpen}
        style={menuTop != null ? { top: `${menuTop}px` } : undefined}
      >
        <div className="portal-mobile-links">
          <Link to="/cyber-security" onClick={() => setMenuOpen(false)}>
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
          <Link to="/cyber-security/status" onClick={() => setMenuOpen(false)}>
            <span>Verify Status</span><i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
          <Link to="/" onClick={() => setMenuOpen(false)}>
            <span>Back to CSI GRIET</span><i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
          </Link>
        </div>
        <div style={{ color: '#737373', fontSize: '0.7rem', letterSpacing: '0.16em', textTransform: 'uppercase', textAlign: 'center' }}>
          JAN 20, 21 &amp; 22 · CSI GRIET
        </div>
      </div>
    </>
  );
}

function PortalFooter() {
  const navigate = useNavigate();
  const location = useLocation();

  const jump = (sectionId) => {
    if (location.pathname !== '/cyber-security') {
      navigate('/cyber-security', { state: { scrollTo: sectionId } });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="portal-footer">
      <div className="portal-container">
        <div className="portal-footer-grid">
          {/* Col 1: Brand */}
          <div className="portal-footer-col portal-footer-brand-col">
            <div className="portal-brand">
              <span className="portal-brand-logos">
                <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" />
                <img src={asset('/assets/images/csi-logo.png')} alt="CSI GRIET" />
              </span>
              <span className="portal-brand-text">
                <span className="portal-brand-title">Computer Society of India</span>
                <span className="portal-brand-sub">Gokaraju Rangaraju Institute of Engineering and Technology</span>
              </span>
            </div>
            <p className="portal-footer-tagline">
              <strong>CyberXplore</strong> — The Art of Breaking the Defense.
              <br />
              Jan 20, 21 &amp; 22 · Prizes Worth ₹3,000
            </p>
            <div className="portal-footer-address">
              <i className="fa-solid fa-location-dot" aria-hidden="true" />
              <span>Bachupally, Hyderabad — 500090</span>
            </div>
            <div className="portal-footer-socials">
              <a href="https://instagram.com/csi_griet" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <i className="fa-brands fa-instagram" aria-hidden="true" />
              </a>
              <a href="https://linkedin.com/company/csigriet/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <i className="fa-brands fa-linkedin-in" aria-hidden="true" />
              </a>
              <a href="mailto:csigriet2023@gmail.com" aria-label="Email">
                <i className="fa-solid fa-envelope" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Col 2: CyberXplore Navigation */}
          <div className="portal-footer-col">
            <h4>CyberXplore</h4>
            <div className="portal-footer-links">
              <Link to="/cyber-security">Home</Link>
              <button type="button" onClick={() => jump('details')}>Event Details</button>
              <button type="button" onClick={() => jump('fees')}>Passes &amp; Fees</button>
              <button type="button" onClick={() => jump('previous-events')}>Previous Events</button>
              <Link to="/cyber-security/status">Verify Status</Link>
              <Link to="/cyber-security/student/register">Register Now</Link>
            </div>
          </div>

          {/* Col 3: Policies & Chapter */}
          <div className="portal-footer-col">
            <h4>Policies</h4>
            <div className="portal-footer-links">
              <Link to="/cyber-security/policies" state={{ scrollTo: 'privacy' }}>Data Privacy Policy</Link>
              <Link to="/cyber-security/policies" state={{ scrollTo: 'refund' }}>Refund &amp; Cancellation</Link>
              <Link to="/cyber-security/policies" state={{ scrollTo: 'contact' }}>Organizing Committee</Link>
              <Link to="/" className="portal-footer-backlink">
                <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Main CSI Site
              </Link>
            </div>
          </div>

          {/* Col 4: Contact Committee */}
          <div className="portal-footer-col">
            <h4>Contact Committee</h4>
            <div className="portal-footer-contacts">
              <a href="tel:+919059019959" className="portal-footer-contact-card">
                <strong>Sai Hansika Rapuru</strong>
                <span>President</span>
                <small><i className="fa-solid fa-phone" aria-hidden="true" /> +91 90590 19959</small>
              </a>
              <a href="tel:+919912576361" className="portal-footer-contact-card">
                <strong>Umesh Chandran Yenugula</strong>
                <span>Vice President</span>
                <small><i className="fa-solid fa-phone" aria-hidden="true" /> +91 99125 76361</small>
              </a>
            </div>
          </div>
        </div>

        <div className="portal-footer-bottom">
          <span>&copy; {new Date().getFullYear()} CyberXplore · CSI GRIET. All rights reserved.</span>
          <div className="portal-footer-bottom-links">
            <Link to="/cyber-security/policies" state={{ scrollTo: 'privacy' }}>Privacy Policy</Link>
            <span aria-hidden="true">·</span>
            <Link to="/cyber-security/policies" state={{ scrollTo: 'refund' }}>Refund Policy</Link>
            <span aria-hidden="true">·</span>
            <a href="mailto:csigriet2023@gmail.com">csigriet2023@gmail.com</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function PortalLayout() {
  const location = useLocation();
  const isRegisterPage = location.pathname.startsWith('/cyber-security/student/register');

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
    <div className={`portal-shell${!isRegisterPage ? ' has-mobile-sticky-cta' : ''}`}>
      <PortalIntro />
      <div className="portal-cyber-bg" aria-hidden="true" />
      <PortalKaliBackdrop />
      <PortalNav />
      <main className="portal-main">
        <Outlet />
      </main>
      <PortalFooter />

      {/* Floating bottom-left looping crime-scene reel (hidden on registration form) */}
      {!isRegisterPage && <CyberCaseReel />}

      {/* Mobile-only sticky bottom Register Now bar (hidden on the registration form itself) */}
      {!isRegisterPage && (
        <div className="portal-mobile-sticky-cta" role="region" aria-label="Quick registration">
          <div className="portal-mobile-sticky-meta">
            <strong>CyberXplore</strong>
            <span>₹250 Single · ₹600 for 3</span>
          </div>
          <Link to="/cyber-security/student/register" className="portal-pill-cta portal-mobile-sticky-btn">
            Register Now
          </Link>
        </div>
      )}
    </div>
  );
}
