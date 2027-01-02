import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sb, cache } from '../../lib/supabase';
import { formatEventDate, parseEventDate } from '../../lib/dates';
import { asset } from '../../lib/asset';

const EVENT_DAYS = [
  {
    day: 'Day 01',
    date: 'Jan 20',
    locked: true,
    lockTitle: 'Topics Locked · Reveal Soon',
    lockMessage: 'We are cooking something that will make this workshop unforgettable. Surprises take some time.',
  },
  {
    day: 'Day 02',
    date: 'Jan 21',
    locked: true,
    lockTitle: 'Lab Lineup Under Wraps',
    lockMessage: 'Real-world explanative sessions built to keep you sharp. Stay tuned — the reveal is coming soon.',
  },
  {
    day: 'Day 03',
    date: 'Jan 22',
    mode: 'CTF Challenges · Mode: Solo',
    locked: false,
    title: 'CTF Challenges',
    summary: 'Challenge-based learning built around real-world scenarios. Every participant competes individually (Mode: Solo) — top performers win prizes worth ₹3,000.',
    topics: [
      'Challenge-based learning — Mode: Solo',
      'Real-world explanative & hands-on learning',
      'Prizes worth ₹3,000 for top performers',
      'Awards & QR-verified certificate distribution',
    ],
  },
];

const MARQUEE_TOP = [
  'CYBERXPLORE',
  'JAN 20, 21 & 22',
  'CTF CHALLENGES',
  'CHALLENGE-BASED LEARNING',
  'MODE: SOLO',
];

const MARQUEE_BOTTOM = [
  'REAL-WORLD EXPLANATIVE LEARNING',
  'HANDS-ON LEARNING',
  'PRIZES WORTH ₹3,000',
  'CSI GRIET',
];

const FEE_TIERS = [
  {
    passes: 1,
    tier: 'Single Pass · 1 Person',
    price: 250,
    unit: 'total',
    calc: '1 × ₹250 per person',
    perks: [
      'Days 1 & 2: Real-world explanative & hands-on learning',
      'Day 3: CTF Challenges (Mode: Solo)',
      'Eligible for prizes worth ₹3,000',
      'Verified CSI GRIET participation certificate',
    ],
    cta: 'Register Now',
    featured: false,
  },
  {
    passes: 3,
    tier: 'Bulk Pack · 3 Passes',
    price: 600,
    unit: 'total',
    calc: 'Bulk ticket discount · Save ₹150 (₹200/person)',
    perks: [
      '3 individual workshop passes (Days 1 & 2)',
      'Discount is for bulk booking only — Mode: Solo CTF',
      'Eligible for prizes worth ₹3,000',
      'Individual verified certificates for all 3',
    ],
    cta: 'Register Now',
    featured: true,
    badge: 'Bulk Discount',
  },
];

export default function PortalHome() {
  const location = useLocation();
  const rootRef = useRef(null);
  const [prevEvents, setPrevEvents] = useState(() => {
    const cached = cache.get('all_events') || cache.get('bento_events');
    return cached ? cached.slice(0, 6) : [];
  });
  const [loadingEvents, setLoadingEvents] = useState(prevEvents.length === 0);
  const [heroImgLoaded, setHeroImgLoaded] = useState(false);

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.state]);

  // Subtle calm fade-in on scroll (no 3D rotation)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      root.querySelectorAll('[data-p-reveal]').forEach((el) => el.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    const scan = () => {
      root.querySelectorAll('[data-p-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    };
    scan();

    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (prevEvents.length > 0) return undefined;
    let active = true;
    sb.from('events').select('id,title,date,slug,image_urls,participants,teams')
      .then(({ data, error }) => {
        if (error) throw error;
        const sorted = [...(data || [])].sort((a, b) => {
          const dateA = parseEventDate(a.date);
          const dateB = parseEventDate(b.date);
          if (!dateA && !dateB) return 0;
          if (!dateA) return 1;
          if (!dateB) return -1;
          return dateB - dateA;
        });
        if (active) {
          setPrevEvents(sorted.slice(0, 6));
          setLoadingEvents(false);
        }
      })
      .catch(() => {
        if (active) setLoadingEvents(false);
      });
    return () => { active = false; };
  }, [prevEvents.length]);

  return (
    <div ref={rootRef}>
      {/* 1. Spacious Hero — natural feathered mask blending seamlessly into #000 */}
      <section className="portal-hero" aria-label="CyberXplore hero">
        <div className="portal-hero-media" aria-hidden="true">
          <img
            src={asset('/assets/images/cyber-hero.jpg')}
            alt=""
            className={`portal-hero-image${heroImgLoaded ? ' is-loaded' : ''}`}
            onLoad={() => setHeroImgLoaded(true)}
          />
        </div>

        <div className="portal-container portal-hero-inner">
          <div className="portal-hero-copy">
            <h1 className="portal-hero-title">
              <span className="portal-line-clip"><span className="portal-line-rise">CyberXplore</span></span>
            </h1>
            <p className="portal-hero-quote">The Art of Breaking the Defense.</p>

            <div className="portal-hero-meta">
              <div className="portal-date-block">
                <span className="portal-date-label">Date</span>
                <span className="portal-date-value">Jan 20, 21, 22</span>
              </div>

              <div className="portal-hero-cta-row">
                <Link to="/cyber-security/student/register" className="portal-pill-cta portal-hero-reg-desktop">
                  Register Now
                </Link>
                <button
                  type="button"
                  className="portal-pill-outline portal-glass"
                  onClick={() => document.getElementById('details')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  Event Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crossed Diagonal Crime-Scene Marquee Tapes */}
      <div className="portal-cross-marquees" aria-hidden="true">
        <div className="portal-marquee-tape portal-marquee-tape--a">
          <div className="portal-marquee-track portal-marquee-track--fwd">
            {[...MARQUEE_TOP, ...MARQUEE_TOP, ...MARQUEE_TOP, ...MARQUEE_TOP].map((label, idx) => (
              <span className="portal-marquee-item" key={`a-${idx}`}>
                <span>{label}</span>
                <span className="portal-marquee-sep">◆</span>
              </span>
            ))}
          </div>
        </div>
        <div className="portal-marquee-tape portal-marquee-tape--b">
          <div className="portal-marquee-track portal-marquee-track--rev">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((label, idx) => (
              <span className="portal-marquee-item" key={`b-${idx}`}>
                <span>{label}</span>
                <span className="portal-marquee-dot" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial Quote Band */}
      <section className="portal-quote-band" aria-label="CyberXplore quote">
        <div className="portal-container" data-p-reveal>
          <blockquote className="portal-quote-text">
            &ldquo;Where Intelligence Breaks Barriers.&rdquo;
          </blockquote>
          <span className="portal-quote-cite">CyberXplore · CSI GRIET</span>
        </div>
      </section>

      {/* 2. Event Details Section */}
      <section id="details" className="portal-section" aria-labelledby="portal-details-title">
        <div className="portal-container">
          <div className="portal-section-head" data-p-reveal>
            <div>
              <span className="portal-kicker">Event Details</span>
              <h2 id="portal-details-title" className="portal-section-title">Learn. Practice. Compete.</h2>
              <p className="portal-section-sub">
                Real-world explanative and hands-on learning across Days 1 &amp; 2 — full session topics
                are currently locked and dropping soon. Day 3 features challenge-based CTF Challenges
                (Mode: Solo) with prizes worth ₹3,000.
              </p>
            </div>
            <Link to="/cyber-security/student/register" className="portal-pill-outline portal-glass">
              Register Now <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="portal-facts-grid" data-p-reveal>
            <div className="portal-fact">
              <span>Dates</span>
              <strong>Jan 20, 21 &amp; 22</strong>
            </div>
            <div className="portal-fact">
              <span>Format</span>
              <strong>Challenge-Based Learning</strong>
            </div>
            <div className="portal-fact">
              <span>Mode</span>
              <strong>Solo</strong>
            </div>
            <div className="portal-fact">
              <span>Prize Pool</span>
              <strong>Prizes Worth ₹3,000</strong>
            </div>
          </div>

          <div className="portal-tracks-grid">
            {EVENT_DAYS.map((item, index) => (
              <article
                className={`portal-day-card${item.locked ? ' portal-day-card--locked' : ''}`}
                key={item.day}
                data-p-reveal
                style={{ '--p-delay': `${index * 70}ms` }}
              >
                <div className="portal-day-meta">
                  <span className="portal-day-tag">{item.day}</span>
                  <span className="portal-day-date">
                    {item.locked && (
                      <span className="portal-lock-pill">
                        <i className="fa-solid fa-lock" aria-hidden="true" /> Locked
                      </span>
                    )}
                    {item.date}
                  </span>
                </div>
                {item.mode && <span className="portal-day-mode">{item.mode}</span>}

                {item.locked ? (
                  <div className="portal-locked-body">
                    <div className="portal-locked-blur" aria-hidden="true">
                      <span className="portal-blur-line portal-blur-line--title" />
                      <span className="portal-blur-line portal-blur-line--sub" />
                      <span className="portal-blur-line portal-blur-line--sub short" />
                      <div className="portal-blur-list">
                        <span className="portal-blur-item" />
                        <span className="portal-blur-item" />
                        <span className="portal-blur-item short" />
                        <span className="portal-blur-item" />
                      </div>
                    </div>
                    <div className="portal-locked-overlay">
                      <span className="portal-locked-icon" aria-hidden="true">
                        <i className="fa-solid fa-lock" />
                      </span>
                      <h3>{item.lockTitle}</h3>
                      <p>{item.lockMessage}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <ul className="portal-day-list">
                      {item.topics.map((topic) => (
                        <li key={topic}>
                          <i className="fa-solid fa-terminal" aria-hidden="true" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </article>
            ))}
          </div>

          <div className="portal-info-strip">
            <div className="portal-info-box portal-glass" data-p-reveal>
              <h4>What You Need</h4>
              <ul>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>Personal laptop with charger (minimum 8 GB RAM recommended).</span></li>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>Setup instructions and lab requirements will be shared before Day 1.</span></li>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>Valid college ID card for campus entry &amp; check-in.</span></li>
              </ul>
            </div>
            <div className="portal-info-box portal-glass" data-p-reveal style={{ '--p-delay': '70ms' }}>
              <h4>What&apos;s Included</h4>
              <ul>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>Real-world explanative &amp; hands-on learning (surprises revealed soon).</span></li>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>Day 3 CTF Challenges (Mode: Solo) — prizes worth ₹3,000 for top performers.</span></li>
                <li><i className="fa-solid fa-check" aria-hidden="true" /><span>QR-verified official CSI GRIET participation certificate for every attendee.</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Passes & Bulk Discounts Section */}
      <section id="fees" className="portal-section portal-section--alt" aria-labelledby="portal-fees-title">
        <div className="portal-container">
          <div className="portal-section-head" data-p-reveal>
            <div>
              <span className="portal-kicker">Passes &amp; Registration Fee</span>
              <h2 id="portal-fees-title" className="portal-section-title">Save on bulk passes.</h2>
              <p className="portal-section-sub">
                Choose a Single Pass (₹250) or a Bulk 3-Pass Pack (₹600) to save ₹150.
                Day 3 CTF Challenges run in challenge-based learning — Mode: Solo.
              </p>
            </div>
          </div>

          <div className="portal-fees-grid">
            {FEE_TIERS.map((plan, index) => (
              <article
                key={plan.passes}
                className={`portal-fee-card${plan.featured ? ' portal-fee-card--featured' : ''}`}
                data-p-reveal
                style={{ '--p-delay': `${index * 80}ms` }}
              >
                {plan.badge && <span className="portal-fee-badge">{plan.badge}</span>}
                <div className="portal-fee-tier">{plan.tier}</div>
                <div className="portal-fee-price-wrap">
                  <span className="portal-fee-price">₹{plan.price}</span>
                  <span className="portal-fee-unit">{plan.unit}</span>
                </div>
                <div className="portal-fee-calc">{plan.calc}</div>
                <ul className="portal-fee-perks">
                  {plan.perks.map((perk) => (
                    <li key={perk}>
                      <i className="fa-solid fa-check" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/cyber-security/student/register?team=${plan.passes}`}
                  className="portal-pill-cta portal-fee-btn"
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>

          <div className="portal-solo-banner portal-glass" data-p-reveal>
            <i className="fa-solid fa-user-shield" aria-hidden="true" />
            <p>
              <strong>Important Competition Rule:</strong> All participants compete <strong>solo</strong> in the Day 3 Mini Cyber Competition, even if registered under the 3-pass bulk pack. Bulk pricing is strictly a ticket discount — there is no team participation in the competition.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Previous Events Showcase */}
      <section id="previous-events" className="portal-section" aria-labelledby="portal-prev-title">
        <div className="portal-container">
          <div className="portal-section-head" data-p-reveal>
            <div>
              <span className="portal-kicker">Archive</span>
              <h2 id="portal-prev-title" className="portal-section-title">Previous Events</h2>
              <p className="portal-section-sub">
                A look back at workshops, hackathons, and technical events organized by CSI GRIET.
              </p>
            </div>
            <Link to="/events" className="portal-pill-outline portal-glass">
              Full Event Archive <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            </Link>
          </div>

          {loadingEvents ? (
            <div className="portal-prev-grid" aria-busy="true" aria-label="Loading previous events">
              {[1, 2, 3].map((slot) => (
                <div className="portal-prev-card portal-prev-sk" key={slot}>
                  <div className="p-sk portal-prev-sk-media" />
                  <div className="portal-prev-body">
                    <div className="p-sk" style={{ height: 11, width: '36%', borderRadius: 4 }} />
                    <div className="p-sk" style={{ height: 18, width: '82%', borderRadius: 4, marginTop: 4 }} />
                    <div className="p-sk" style={{ height: 14, width: '52%', borderRadius: 4 }} />
                    <div className="portal-prev-foot" style={{ marginTop: 12 }}>
                      <div className="p-sk" style={{ height: 12, width: '38%', borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : prevEvents.length > 0 ? (
            <div className="portal-prev-grid">
              {prevEvents.map((event, index) => {
                const img = event.image_urls?.[0];
                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.slug || event.id}`}
                    className="portal-prev-card"
                    data-p-reveal
                    style={{ '--p-delay': `${(index % 3) * 60}ms` }}
                  >
                    <div className="portal-prev-media">
                      {img ? (
                        <img src={img} alt={event.title} loading="lazy" />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#525252' }}>
                          <i className="fa-solid fa-shield-halved" style={{ fontSize: '2rem' }} />
                        </div>
                      )}
                    </div>
                    <div className="portal-prev-body">
                      <span className="portal-prev-date">{formatEventDate(event.date, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      <h3>{event.title}</h3>
                      <div className="portal-prev-foot">
                        <span>{event.participants ? `${event.participants} participants` : 'View recap'}</span>
                        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="portal-prev-grid">
              {[1, 2, 3].map((slot) => (
                <div className="portal-prev-placeholder" data-p-reveal style={{ '--p-delay': `${slot * 60}ms` }} key={slot}>
                  <i className="fa-regular fa-image" aria-hidden="true" />
                  <strong>Previous Event Slot {slot}</strong>
                  <span>Reserved space to showcase past CSI GRIET event photos &amp; recaps.</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
