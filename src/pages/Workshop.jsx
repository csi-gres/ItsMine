import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './workshop.css';

const WORKSHOP_DEADLINE = new Date('2027-01-20T00:00:00+05:30').getTime();
const WORKSHOP_DATES = '20 · 21 · 22 January 2027';
const INDIVIDUAL_REGISTRATION_URL = 'https://shorturl.at/c53Ts';
const TEAM_REGISTRATION_URL = 'https://shorturl.at/qJ673';

function getTimeRemaining() {
  const totalSeconds = Math.max(0, Math.floor((WORKSHOP_DEADLINE - Date.now()) / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function Workshop() {
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(getTimeRemaining);

  useEffect(() => {
    const updateCountdown = () => setTimeRemaining(getTimeRemaining());
    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!registrationOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setRegistrationOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [registrationOpen]);

  return (
    <>
      <section className="workshop-page">
        <div className="workshop-shell">
          <span className="workshop-bracket workshop-bracket-top-left" aria-hidden="true" />
          <span className="workshop-bracket workshop-bracket-top-right" aria-hidden="true" />
          <span className="workshop-bracket workshop-bracket-bottom-left" aria-hidden="true" />
          <span className="workshop-bracket workshop-bracket-bottom-right" aria-hidden="true" />
          <span className="workshop-crosshair workshop-crosshair-left-upper" aria-hidden="true">+</span>
          <span className="workshop-crosshair workshop-crosshair-left-lower" aria-hidden="true">+</span>
          <span className="workshop-crosshair workshop-crosshair-right-upper" aria-hidden="true">+</span>
          <span className="workshop-crosshair workshop-crosshair-right-lower" aria-hidden="true">+</span>

          <div className="workshop-content">
            <p className="workshop-status"><span className="workshop-status-dot" /> REGISTRATIONS OPEN · CSI GRIET</p>
            <h1 className="workshop-title"><span>Cyber Security</span><span>Workshop</span></h1>
            <div className="workshop-metadata" aria-label="Workshop schedule">
              <span
                className="workshop-metadata-item workshop-countdown"
                role="timer"
                aria-label={`Workshop starts in ${timeRemaining.days} days, ${timeRemaining.hours} hours, ${timeRemaining.minutes} minutes, and ${timeRemaining.seconds} seconds`}
              >
                <span className="workshop-countdown-label">STARTS IN</span>
                <span className="workshop-countdown-values">
                  <span className="workshop-countdown-unit"><strong>{timeRemaining.days}</strong><small>D</small></span>
                  <span className="workshop-countdown-unit"><strong>{String(timeRemaining.hours).padStart(2, '0')}</strong><small>H</small></span>
                  <span className="workshop-countdown-unit"><strong>{String(timeRemaining.minutes).padStart(2, '0')}</strong><small>M</small></span>
                  <span className="workshop-countdown-unit"><strong>{String(timeRemaining.seconds).padStart(2, '0')}</strong><small>S</small></span>
                </span>
              </span>
              <span className="workshop-metadata-item">{WORKSHOP_DATES}</span>
              <span className="workshop-metadata-item">3-DAY WORKSHOP</span>
            </div>
            <button type="button" className="workshop-register" onClick={() => setRegistrationOpen(true)}>
              Register Now <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </button>
            <div className="workshop-highlights" aria-label="Workshop highlights">
              <article className="workshop-highlight-card">
                <i className="fa-solid fa-microchip" aria-hidden="true" />
                <span>Hands-On Labs</span>
              </article>
              <article className="workshop-highlight-card">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
                <span>Security Fundamentals</span>
              </article>
              <article className="workshop-highlight-card">
                <i className="fa-solid fa-calendar-days" aria-hidden="true" />
                <span>Mini-Hackathon</span>
              </article>
            </div>
          </div>
        </div>
      </section>

      {registrationOpen && createPortal(
        <div
          className="workshop-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRegistrationOpen(false);
          }}
        >
          <section className="workshop-modal" role="dialog" aria-modal="true" aria-labelledby="workshop-modal-title">
            <button type="button" className="workshop-modal-close" aria-label="Close registration options" onClick={() => setRegistrationOpen(false)}>
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
            <p className="workshop-modal-kicker">Choose how you’ll participate</p>
            <h2 id="workshop-modal-title">Register for the workshop</h2>
            <div className="workshop-registration-options">
              <a href={INDIVIDUAL_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="workshop-registration-option">
                <i className="fa-solid fa-user" aria-hidden="true" />
                <span><strong>Individual Registration</strong><small>Register as a single participant</small></span>
                <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
              </a>
              <a href={TEAM_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="workshop-registration-option">
                <i className="fa-solid fa-users" aria-hidden="true" />
                <span><strong>Team Registration</strong><small>Register with your team</small></span>
                <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
