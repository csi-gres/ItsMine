import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { formatEventDate, parseEventDate } from '../lib/dates';
import { Skeleton } from '../components/Skeleton';

const fallbackImage = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=75';

function EventCardSkeleton() {
  return (
    <li className="ev-item" aria-hidden="true">
      <div className="ev-card ev-card--sk">
        <Skeleton h="auto" w="100%" radius="0" className="ev-sk-media" />
        <div className="ev-body">
          <Skeleton h="12px" w="34%" radius="0" />
          <Skeleton h="22px" w="86%" radius="0" style={{ marginTop: 14 }} />
          <Skeleton h="22px" w="58%" radius="0" style={{ marginTop: 8 }} />
        </div>
        <div className="ev-foot"><Skeleton h="12px" w="42%" radius="0" /></div>
      </div>
    </li>
  );
}

export default function Events() {
  const [events, setEvents] = useState(cache.get('all_events') || []);
  const [loading, setLoading] = useState(!cache.get('all_events'));
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    if (cache.get('all_events')) {
      setLoading(false);
      return () => { active = false; };
    }
    sb.from('events').select('*').then(({ data, error: queryError }) => {
      if (queryError) throw queryError;
      const sorted = [...(data || [])].sort((a, b) => {
        const dateA = parseEventDate(a.date);
        const dateB = parseEventDate(b.date);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateB - dateA;
      });
      cache.set('all_events', sorted);
      if (active) {
        setEvents(sorted);
        setLoading(false);
      }
    }).catch((loadError) => {
      console.error('Events failed to load:', loadError.message);
      if (active) {
        setError(`Events could not be loaded: ${loadError.message}`);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => [...new Set(events.map((event) => event.category || event.type).filter(Boolean))], [events]);
  const filteredEvents = filter === 'All'
    ? events
    : events.filter((event) => (event.category || event.type) === filter);

  return (
    <section className="ev-page">
      <div className="container">
        <header className="ev-head">
          <h1>Events that shaped our chapter.</h1>
          <p>From hackathons to workshops, every event is crafted to challenge, inspire, and connect.</p>
        </header>

        <div className="ev-bar">
          {loading ? (
            <div className="ev-tabs-sk" aria-hidden="true">
              <Skeleton h="14px" w="46px" radius="0" /><Skeleton h="14px" w="84px" radius="0" /><Skeleton h="14px" w="70px" radius="0" />
            </div>
          ) : (
            <div className="ev-tabs" role="group" aria-label="Filter events">
              {['All', ...categories].map((category) => (
                <button type="button" key={category} className={`ev-tab${filter === category ? ' is-active' : ''}`} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>
              ))}
            </div>
          )}
          <span className="ev-count">{loading ? <Skeleton h="12px" w="64px" radius="0" /> : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'event' : 'events'}`}</span>
        </div>

        {loading && (
          <ul className="ev-grid" aria-busy="true" aria-label="Loading events">
            {Array.from({ length: 6 }, (_, index) => <EventCardSkeleton key={index} />)}
          </ul>
        )}
        {error && <div className="empty-state" role="alert"><h3>Unable to load events</h3><p>{error}</p></div>}
        {!loading && !error && filteredEvents.length === 0 && <div className="empty-state"><h3>No events yet.</h3><p>Check back soon.</p></div>}
        {!loading && !error && filteredEvents.length > 0 && (
          <ul className="ev-grid">
            {filteredEvents.map((event) => {
              const image = event.image_urls?.[0] || event.image_url || fallbackImage;
              const date = formatEventDate(event.date, { year: 'numeric', month: 'long', day: 'numeric' });
              const facts = [event.participants && `${event.participants} participants`, event.teams && `${event.teams} teams`].filter(Boolean);
              return (
                <li className="ev-item" key={event.id}>
                  <Link className="ev-card" to={`/events/${event.slug || event.id}`}>
                    <div className="ev-media"><img src={image} alt="" loading="lazy" /></div>
                    <div className="ev-body">
                      <time>{date}</time>
                      <h3>{event.title}</h3>
                    </div>
                    <div className="ev-foot">
                      <span>{facts.join('  /  ') || 'View details'}</span>
                      <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
