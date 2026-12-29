import { useEffect, useState } from 'react';
import { asset } from '../lib/asset';
import { NavLink } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/workshop', label: 'Workshop' },
  { to: '/events', label: 'Events' },
  { to: '/reports', label: 'Reports' },
  { to: '/magazine', label: 'Magazine' },
  { to: '/team', label: 'Our Team' },
  { to: '/alumni', label: 'Alumni' },
  { to: '/certificates', label: 'Certificates', cta: true },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <AnnouncementBar />
      <nav id="nav" className={scrolled ? 'scrolled' : ''} aria-label="Main navigation">
        <NavLink to="/" className="nav-brand" onClick={closeMenu}>
          <span className="nav-brand-logos">
            <span className="nav-logo"><img src={asset('/assets/images/csi-logo.png')} alt="CSI" className="nav-logo-img" /></span>
            <span className="nav-divider" />
            <span className="nav-logo nav-logo-griet"><img src={asset('/assets/images/griet-logo.png')} alt="GRIET" className="nav-logo-img" /></span>
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-name">Computer Society of India</span>
            <span className="nav-brand-sub">Gokaraju Rangaraju Institute of Engineering and Technology</span>
          </span>
        </NavLink>

        <ul className="nav-links" role="list">
          {links.map(({ to, href, label, end, cta }) => (
            <li key={to || href}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={`nav-link${cta ? ' nav-cta' : ''}`}>
                  {label}
                </a>
              ) : (
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}${cta ? ' nav-cta' : ''}`}
                >
                  {label}
                </NavLink>
              )}
            </li>
          ))}
        </ul>

        <button
          className={`nav-hamburger${menuOpen ? ' open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
      </nav>

      <div id="mobile-menu" className={menuOpen ? 'open' : ''} role="dialog" aria-modal={menuOpen || undefined} aria-label="Site navigation" aria-hidden={!menuOpen}>
        <div className="mobile-menu-header">
          <NavLink to="/" className="mobile-menu-brand" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>
            <img src={asset('/assets/images/csi-logo.png')} alt="" />
            <span><strong>CSI GRIET</strong><small>Student Chapter</small></span>
          </NavLink>
          <button type="button" className="mobile-menu-dismiss" onClick={closeMenu} aria-label="Close menu" tabIndex={menuOpen ? 0 : -1}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <nav className="mobile-menu-links" aria-label="Mobile navigation">
          {links.map(({ to, href, label, end, cta }) => {
            const className = `nav-link${cta ? ' nav-cta' : ''}`;
            const menuItemContent = <>{label}<i className="fa-solid fa-arrow-right" aria-hidden="true" /></>;
            return href ? (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
              >
                {menuItemContent}
              </a>
            ) : (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `${className}${isActive ? ' active' : ''}`}
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
              >
                {menuItemContent}
              </NavLink>
            );
          })}
        </nav>
        <div className="mobile-menu-footer">COMPUTER SOCIETY OF INDIA · GRIET</div>
      </div>
    </>
  );
}
