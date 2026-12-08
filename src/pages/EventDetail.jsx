import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { formatEventDate } from '../lib/dates';
import { Skeleton, SkeletonText } from '../components/Skeleton';
import MemoryDeck from '../components/MemoryDeck';

const fallbackImage = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80';

export default function EventDetail() {
  const { slug } = useParams();
  const [event, setEvent] = useState(cache.get(`event_${slug}`) || null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const cached = cache.get(`event_${slug}`);
    if (cached) {
      setEvent(cached);
      return () => { active = false; };
    }

    sb.from('events').select('*').eq('slug', slug).maybeSingle()
      .then(async (result) => {
        if (result.error) throw result.error;
        if (result.data) return result.data;
        const byId = await sb.from('events').select('*').eq('id', slug).maybeSingle();
        if (byId.error) throw byId.error;
        return byId.data;
      })
      .then((data) => {
        if (!data) throw new Error('This event could not be found.');
        cache.set(`event_${slug}`, data);
        if (active) setEvent(data);
      })
      .catch((loadError) => {
        console.error('Event details failed to load:', loadError.message);
        if (active) setError(loadError.message);
      });

    return () => { active = false; };
  }, [slug]);

  if (error) return <div className="container empty-state" role="alert"><h3>Event unavailable</h3><p>{error}</p><Link className="btn-primary" to="/events">Back to events</Link></div>;
  if (!event) return (
    <div className="container event-loading" role="status" aria-label="Loading event details" aria-busy="true">
      <Skeleton h="14px" w="110px" radius="4px" style={{ marginBottom: 18 }} />
      <Skeleton h="42px" w="min(620px, 85%)" radius="8px" style={{ marginBottom: 32 }} />
      <div className="event-detail-loading-grid">
        <div>
          <Skeleton h="26px" w="240px" radius="6px" style={{ marginBottom: 20 }} />
          <SkeletonText lines={5} lastWidth="64%" />
          <Skeleton h="26px" w="190px" radius="6px" style={{ marginTop: 40, marginBottom: 20 }} />
          <SkeletonText lines={4} lastWidth="72%" />
        </div>
        <div className="event-detail-loading-sidebar">
          <Skeleton h="130px" radius="14px" style={{ marginBottom: 18 }} />
          <Skeleton h="48px" radius="8px" />
        </div>
      </div>
    </div>
  );

  const image = event.image_urls?.[0] || event.image_url || fallbackImage;
  const date = formatEventDate(event.date, { year: 'numeric', month: 'long', day: 'numeric' }) || '—';
  const participants = event.participants ?? '—';
  const teams = event.teams ?? '—';
  const timeline = Array.isArray(event.timeline) ? event.timeline : [];
  const gallery = Array.isArray(event.image_urls) ? event.image_urls.filter(Boolean) : [];

  return (
    <article className="ed-page">
      <div className="container">
        <div className="ed-crumb">
          <Link className="ed-back" to="/events"><i className="fa-solid fa-arrow-left" aria-hidden="true" /> All events</Link>
          <span>Event details</span>
        </div>

        <header className="ed-head">
          <div className="ed-kicker">Event</div>
          <h1>{event.title}</h1>
          <dl className="ed-facts">
            <div><dt><i className="fa-regular fa-calendar" aria-hidden="true" /> Date</dt><dd>{date}</dd></div>
            <div><dt><i className="fa-solid fa-users" aria-hidden="true" /> Participants</dt><dd>{participants}</dd></div>
            <div><dt><i className="fa-solid fa-trophy" aria-hidden="true" /> Teams</dt><dd>{teams}</dd></div>
          </dl>
        </header>

        <figure className="ed-cover">
          <img src={image} alt={event.title} />
        </figure>

        <div className="ed-body">
          <div className="ed-main">
            <section className="ed-section" data-reveal>
              <div className="ed-label">Overview</div>
              <h2>About this event</h2>
              <p className="ed-desc">{event.description || 'No description available.'}</p>
            </section>

            {timeline.length > 0 && (
              <section className="ed-section" data-reveal>
                <div className="ed-label">Schedule</div>
                <h2>Event timeline</h2>
                <ol className="ed-timeline">
                  {timeline.map((item, index) => (
                    <li key={`${item.title}-${index}`} style={{ '--i': index }}>
                      <span className="ed-step">{String(index + 1).padStart(2, '0')}</span>
                      <div className="ed-step-copy">
                        <strong>{item.title}</strong>
                        {item.description && <p>{item.description}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          <aside className="ed-aside" aria-label="Event summary">
            <div className="ed-aside-card">
              <div className="ed-label">At a glance</div>
              <div className="ed-stats">
                <div><strong>{participants}</strong><span>Participants</span></div>
                <div><strong>{teams}</strong><span>Teams</span></div>
              </div>
              <div className="ed-aside-date"><i className="fa-regular fa-calendar" aria-hidden="true" /> {date}</div>
              <Link className="btn-primary ed-cta" to="/certificates"><i className="fa-solid fa-certificate" aria-hidden="true" /> Get Certificate</Link>
              <Link className="ed-more" to="/events">Browse more events <i className="fa-solid fa-arrow-right" aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>

      </div>

      {gallery.length > 1 && (
        <MemoryDeck
          images={gallery}
          title="Moments from the event"
          note={`Photos from ${event.title}. Tap a photo behind to bring it forward.`}
          label="Event gallery"
          alt={event.title}
          autoPlay
        />
      )}
    </article>
  );
}
