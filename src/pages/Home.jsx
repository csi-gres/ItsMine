import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { formatEventDate, parseEventDate } from '../lib/dates';
import { Skeleton, SkeletonGrid } from '../components/Skeleton';
import MemoryDeck from '../components/MemoryDeck';
import AboutSection from '../components/AboutSection';

const fallbackImage = 'https://res.cloudinary.com/v1oq5wok/image/upload/f_auto/q_auto/LETTER_OF_UNDERTAKING.png';
const metrics = [
  ['1200', 'Total Participants'],
  ['280', 'Teams Competed'],
  ['40', 'Events Organized'],
  ['8', 'Years of Excellence'],
];
const fallbackMemories = [
  'photo-1511578314322-379afb476865',
  'photo-1527529482837-4698179dc6ce',
  'photo-1475721027785-f74eccf877e2',
  'photo-1540575467063-178a50c2df87',
].map((id) => `https://images.unsplash.com/${id}?w=600&q=75`);

/** Counts up from 0 once the number scrolls into view (instant when motion is reduced). */
function CountUp({ to, duration = 1400 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      setValue(to);
      return undefined;
    }
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        setValue(Math.round(to * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [to, duration]);

  return <span ref={ref} className="stat-count">{value}</span>;
}

export default function Home() {
  const location = useLocation();
  const [hero, setHero] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [heroLoading, setHeroLoading] = useState(!cache.get('hero_section_v2'));
  const [eventsLoading, setEventsLoading] = useState(!cache.get('bento_events'));

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.state]);

  useEffect(() => {
    let active = true;
    const cachedHero = cache.get('hero_section_v2');
    const cachedEvents = cache.get('bento_events');
    if (cachedHero) {
      setHero(cachedHero[0] || null);
      setHeroLoading(false);
    }
    if (cachedEvents) {
      setEvents(cachedEvents);
      setEventsLoading(false);
    }

    const reportError = (section, loadError) => {
      console.error(`${section} failed to load:`, loadError.message);
      if (active) {
        if (section === 'Hero content') setHeroLoading(false);
        if (section === 'Events') setEventsLoading(false);
        setError((message) => [message, `${section} could not be loaded.`].filter(Boolean).join(' '));
      }
    };

    if (!cachedHero) {
      const heroQuery = (columns) => sb.from('hero_section')
        .select(columns)
        .eq('type', 'hero').order('updated_at', { ascending: false }).limit(1);
      const baseColumns = 'id,type,hero_title,btn1_label,btn1_link,link_type,hero_image_url,updated_at';
      // If hero_schema_update.sql has not been run yet, hero_image_mobile_url does not exist
      // and the whole query would fail - retry without it so the hero still loads.
      heroQuery(`${baseColumns},hero_image_mobile_url`)
        .then(({ data, error: queryError }) => (queryError ? heroQuery(baseColumns) : { data, error: null }))
        .then(({ data, error: queryError }) => {
          if (queryError) throw queryError;
          const rows = data || [];
          cache.set('hero_section_v2', rows);
          if (active) {
            setHero(rows[0] || null);
            setHeroLoading(false);
          }
        })
        .catch((loadError) => reportError('Hero content', loadError));
    }

    if (!cachedEvents) {
      sb.from('events').select('id,title,date,slug,image_urls')
        .then(({ data, error: queryError }) => {
          if (queryError) throw queryError;
          const rows = [...(data || [])].sort((a, b) => {
            const dateA = parseEventDate(a.date);
            const dateB = parseEventDate(b.date);
            if (!dateA && !dateB) return 0;
            if (!dateA) return 1;
            if (!dateB) return -1;
            return dateB - dateA;
          });
          cache.set('bento_events', rows);
          if (active) {
            setEvents(rows);
            setEventsLoading(false);
          }
        })
        .catch((loadError) => reportError('Events', loadError));
    }

    return () => { active = false; };
  }, []);

  const title = hero?.hero_title || 'Where Technology Meets Excellence';
  // Use whichever image exists, so a hero with only a mobile (or only a laptop) image still renders.
  const heroImage = hero?.hero_image_url || hero?.hero_image_mobile_url || '';
  const heroImageMobile = hero?.hero_image_mobile_url || heroImage;
  const memories = events.flatMap((event) => event.image_urls || []).filter(Boolean).slice(0, 12);

  return (
    <>
      <section id="hero">
        {/* Background image: hero_image_mobile_url on phones/small tablets, hero_image_url on larger screens */}
        {heroImage && (
          <picture>
            <source media="(max-width: 860px)" srcSet={heroImageMobile} />
            <img className="hero-background" src={heroImage} alt="" aria-hidden="true" loading="eager" fetchpriority="high" />
          </picture>
        )}
        <div className="container">
          <div className="hero-inner">
            <div className="hero-content">
              {heroLoading ? (
                <div className="home-hero-title-skeleton" aria-label="Loading featured content" aria-busy="true">
                  <Skeleton h="clamp(48px, 7vw, 94px)" w="96%" radius="10px" style={{ marginBottom: 14 }} />
                  <Skeleton h="clamp(48px, 7vw, 94px)" w="78%" radius="10px" />
                </div>
              ) : <h1 className="hero-headline"><span className="hero-headline-text">{title}</span></h1>}
              <p className="hero-sub">We are the premier student technology chapter at GRIET — building engineers, leaders, and innovators through hands-on events, mentorship, and a thriving technical community.</p>
              <div className="hero-actions">
                <Link className="btn-primary" to="/events"><i className="fa-solid fa-calendar-days" /> {hero?.btn1_label || 'Explore Events'}</Link>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  <i className="fa-solid fa-arrow-down" /> About CSI GRIET
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section" aria-label="Club statistics">
        <div className="container"><div className="stats-grid">
          {metrics.map(([number, label], index) => (
            <div className="stat-item animated" data-reveal style={{ '--d': `${index * 90}ms` }} key={label}>
              <div className="stat-number"><CountUp to={Number(number)} /><span className="stat-suffix">+</span></div>
              <div className="stat-label">{label}</div><div className="stat-bar" />
            </div>
          ))}
        </div></div>
      </section>

      <AboutSection />

      <section className="events-section" aria-label="Recent events">
        <div className="container">
          <div className="section-header" data-reveal><div className="section-header-inner">
            <div><div className="eyebrow" style={{ marginBottom: 10 }}>Our Events</div><h2 className="display-md">Experiences worth remembering</h2></div>
            <Link className="view-all-link" to="/events">View all events <i className="fa-solid fa-arrow-right" /></Link>
          </div></div>
          {error && <p className="empty-state" role="status">{error}</p>}
          {eventsLoading ? <SkeletonGrid count={3} imgH="220px" /> : events.length ? (
            <div className="bento-grid">
              {events.slice(0, 6).map((event, index) => (
                <Link className={`bento-card bento-card-${index + 1}`} data-reveal style={{ '--d': `${index * 80}ms` }} to={`/events/${event.slug || event.id}`} key={event.id}>
                  <img className="bento-img" src={event.image_urls?.[0] || fallbackImage} alt={event.title} loading="lazy" />
                  <div className="bento-overlay"><div className="bento-tag">Event</div><div className="bento-title">{event.title}</div><div className="bento-date">{formatEventDate(event.date)}</div></div>
                </Link>
              ))}
            </div>
          ) : !error ? <div className="empty-state"><h3>No events yet</h3><p>Check back soon.</p></div> : null}
        </div>
      </section>

      <MemoryDeck images={memories.length ? memories : fallbackMemories} loading={eventsLoading} />
    </>
  );
}
