import { useEffect, useState } from 'react';
import { asset } from '../lib/asset';
import { Link } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { parseEventDate } from '../lib/dates';
import { Skeleton } from './Skeleton';

export default function Footer() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(!cache.get('footer_events'));
  const [eventsError, setEventsError] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = cache.get('footer_events');
    if (cached) {
      setEvents(cached);
      setLoading(false);
      return () => { active = false; };
    }

    sb.from('events').select('id,title,slug,date')
      .then(({ data, error }) => {
        if (error) throw error;
        const sorted = [...(data || [])].sort((a, b) => {
          const dateA = parseEventDate(a.date);
          const dateB = parseEventDate(b.date);
          if (!dateA && !dateB) return 0;
          if (!dateA) return 1;
          if (!dateB) return -1;
          return dateA - dateB;
        }).slice(0, 4);
        if (active) {
          setEvents(sorted);
          cache.set('footer_events', sorted);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error('Footer events failed to load:', error.message);
        if (active) {
          setEventsError(true);
          setLoading(false);
        }
      });

    return () => { active = false; };
  }, []);

  return (
    <footer className="footer-v2">
      <div className="footer-main container">
        <div className="footer-brand-col">
          <div className="footer-brand-logos">
            <span className="footer-logo">
              <img src={asset('/assets/images/csi-logo.png')} alt="CSI" className="footer-logo-img" />
            </span>
            <span className="footer-logo-divider" aria-hidden="true" />
            <span className="footer-logo footer-logo-griet">
              <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" className="footer-logo-img" />
            </span>
          </div>
          <div className="footer-eyebrow">Student Chapter</div>
          <div className="footer-brand-name">Computer Society of India</div>
          <div className="footer-brand-sub">Gokaraju Rangaraju Institute of Engineering and Technology</div>
          <p className="footer-tagline">Building engineers, leaders and innovators through technology, events, and community.</p>
          <div className="footer-social-row">
            <a className="footer-social-btn" href="https://instagram.com/csi_griet" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
            <a className="footer-social-btn" href="https://linkedin.com/company/csigriet/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in" /></a>
            <a className="footer-social-btn" href="mailto:csigriet2023@gmail.com" aria-label="Email"><i className="fa-solid fa-envelope" /></a>
          </div>
          <div className="footer-address"><i className="fa-solid fa-location-dot" /> <span>Bachupally, Hyderabad — 500090</span></div>
        </div>

        <div className="footer-links-col">
          <div className="footer-col-heading">Events</div>
          <nav className="footer-nav-list" aria-label="Recent events">
            {loading && (
              <div className="footer-events-skeleton" aria-label="Loading events" aria-busy="true">
                <Skeleton h="12px" w="82%" radius="3px" style={{ marginBottom: 14 }} />
                <Skeleton h="12px" w="68%" radius="3px" style={{ marginBottom: 14 }} />
                <Skeleton h="12px" w="76%" radius="3px" />
              </div>
            )}
            {eventsError && <span className="footer-nav-item footer-muted">Events unavailable</span>}
            {events.map((event) => (
              <Link key={event.id} className="footer-nav-item" to={`/events/${event.slug || event.id}`}>{event.title}</Link>
            ))}
            <Link className="footer-nav-item footer-nav-all" to="/events">View all events <i className="fa-solid fa-arrow-right" /></Link>
          </nav>
          <div className="footer-col-heading footer-col-gap">Reports</div>
          <nav className="footer-nav-list" aria-label="Reports">
            <Link className="footer-nav-item" to="/reports">Event Reports</Link>
            <a className="footer-nav-item" href={asset('/assets/reports/Report26.pdf')}>Annual Report 2024</a>
          </nav>
        </div>

        <div className="footer-contact-col">
          <div className="footer-col-heading">Contact</div>
          <div className="footer-contact-list">
            <div className="footer-contact-card">
              <div className="footer-contact-name">Sai Hansika Rapuru</div>
              <div className="footer-contact-position">President</div>
              <a className="footer-contact-phone" href="tel:+919059019959"><i className="fa-solid fa-phone" />+91 9059019959</a>
            </div>
            <div className="footer-contact-card">
              <div className="footer-contact-name">Umesh Chandran Yenugula</div>
              <div className="footer-contact-position">Vice President</div>
              <a className="footer-contact-phone" href="tel:+919912576361"><i className="fa-solid fa-phone" />+91 9912576361</a>
            </div>
          </div>
        </div>

        <div className="footer-actions-col">
          <div className="footer-col-heading">Explore</div>
          <nav className="footer-nav-list" aria-label="Site links">
            <Link className="footer-nav-item" to="/" state={{ scrollTo: 'about' }}>About Us</Link>
            <Link className="footer-nav-item" to="/event-portal">Event Registration Portal</Link>
            <Link className="footer-nav-item" to="/magazine">CSI E-Magazine</Link>
            <Link className="footer-nav-item" to="/team">Team</Link>
            <Link className="footer-nav-item" to="/alumni">Alumni</Link>
            <Link className="footer-nav-item" to="/certificates">Certificates</Link>
            <a className="footer-nav-item" href="https://www.griet.ac.in" target="_blank" rel="noopener noreferrer">Visit GRIET</a>
            <a className="footer-nav-item" href="https://www.csiindia.org" target="_blank" rel="noopener noreferrer">CSI Membership</a>
          </nav>
          <div className="footer-col-heading footer-col-gap">Feedback</div>
          <nav className="footer-nav-list" aria-label="Feedback">
            <a className="footer-nav-item footer-feedback-link" href="mailto:csigriet2023@gmail.com?subject=Feedback%20for%20CSI%20GRIET"><i className="fa-solid fa-comment-dots" />Share Feedback</a>
            <a className="footer-nav-item footer-feedback-link" href="mailto:csigriet2023@gmail.com?subject=Complaint%20—%20CSI%20GRIET"><i className="fa-solid fa-triangle-exclamation" />Report a Complaint</a>
            <a className="footer-nav-item footer-feedback-link" href="mailto:csigriet2023@gmail.com?subject=Idea%20Suggestion%20—%20CSI%20GRIET"><i className="fa-solid fa-lightbulb" />Suggest an Idea</a>
          </nav>
        </div>
      </div>

      <div className="footer-bottom-v2">
        <div className="footer-bottom-inner container">
          <div className="footer-copy">&copy; {new Date().getFullYear()} CSI GRIET. All rights reserved.</div>
          <div className="footer-bottom-meta">
            <div className="footer-visitor-count">
              <span className="footer-visitor-label">Visitors</span>
              <a
                className="footer-visitor-link"
                href="https://www.hitwebcounter.com/"
                target="_blank"
                rel="noopener noreferrer"
                title="Web Counter"
              >
                <img
                  src="https://www.hitwebcounter.com/counter/counter.php?page=21533200&style=0006&nbdigits=5&type=page"
                  alt="Web Counter"
                  decoding="async"
                  style={{ border: 0, maxWidth: '100%', height: 'auto' }}
                />
              </a>
            </div>
            <Link className="footer-help-link" to="/help"><i className="fa-solid fa-circle-question" /> Help</Link>
          </div>
          <div className="footer-credit">Built by <strong>Umesh</strong> <span aria-hidden="true">·</span> Maintained by <strong>Uday</strong></div>
        </div>
      </div>
    </footer>
  );
}
