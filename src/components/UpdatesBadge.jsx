import { useEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../lib/asset';
import { Link } from 'react-router-dom';
import { Skeleton } from './Skeleton';
import './updates-badge.css';

/**
 * Expected update shape (either from Supabase table `updates`, or the
 * FALLBACK_UPDATES array below):
 * {
 *   id:       string | number   (required, unique)
 *   tag:      'New' | 'Event' | 'Deadline' | 'Alert' | 'Announcement'
 *   text:     string            (required — the update headline, kept short)
 *   href:     string            (required — '/events/slug' for internal routes,
 *                                 or a full 'https://...' URL for external links)
 *   external: boolean           (optional — true if href should open in a new tab)
 *   date:     string            (optional, ISO date — shown as a relative/short date)
 * }
 *
 * To wire this to real data, create a Supabase table called `updates` with
 * columns (id, tag, text, href, external, date, is_active, created_at) and
 * this component will use it automatically — see fetchUpdates() below.
 */
const FALLBACK_UPDATES = [
  {
    id: 'u1',
    tag: 'New',
    text: 'Registrations open for the next CSI GRIET Hackathon',
    href: '/events',
    external: false,
    date: null,
  },
  {
    id: 'u2',
    tag: 'Announcement',
    text: 'Annual Report 2024 is now available to read',
    href: asset('/assets/reports/Report26.pdf'),
    external: true,
    date: null,
  },
  {
    id: 'u3',
    tag: 'Event',
    text: 'Team CSI GRIET is recruiting — apply via Help & Docs',
    href: '/help',
    external: false,
    date: null,
  },
];

const TAG_STYLES = {
  New: 'ub__tag--new',
  Event: 'ub__tag--event',
  Deadline: 'ub__tag--deadline',
  Alert: 'ub__tag--alert',
  Announcement: 'ub__tag--announce',
};

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return null;
  }
}

/**
 * Tries a Supabase `updates` table; falls back to FALLBACK_UPDATES on any
 * error (missing table, network issue, etc.) so this never blocks the page.
 */
async function fetchUpdates(sb) {
  if (!sb) return FALLBACK_UPDATES;
  try {
    const { data, error } = await sb
      .from('updates')
      .select('id,tag,text,href,external,date')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(6);
    if (error) throw error;
    if (!data || data.length === 0) return FALLBACK_UPDATES;
    return data;
  } catch {
    return FALLBACK_UPDATES;
  }
}

export default function UpdatesBadge({ sb, items, rotateMs = 4500 }) {
  const [list, setList] = useState(items || null); // null = loading (only when no items/sb passed)
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (items) { setList(items); return; }
    let alive = true;
    fetchUpdates(sb).then((data) => { if (alive) setList(data); });
    return () => { alive = false; };
  }, [sb, items]);

  const count = list?.length || 0;

  useEffect(() => {
    if (!count || count < 2 || paused) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, rotateMs);
    return () => clearInterval(timerRef.current);
  }, [count, paused, rotateMs]);

  const current = useMemo(() => (list && count ? list[index % count] : null), [list, index, count]);

  if (list === null) {
    return (
      <div className="ub ub--loading">
        <Skeleton h="34px" w="280px" radius="999px" />
      </div>
    );
  }

  if (!current) return null;

  const tagClass = TAG_STYLES[current.tag] || 'ub__tag--announce';
  const dateLabel = formatDate(current.date);

  const content = (
    <>
      <span className={`ub__tag ${tagClass}`}>{current.tag || 'Update'}</span>
      <span className="ub__text">{current.text}</span>
      {dateLabel && <span className="ub__date">{dateLabel}</span>}
      <i className="fa-solid fa-chevron-right ub__arrow" aria-hidden="true" />
    </>
  );

  const goTo = (i) => setIndex(((i % count) + count) % count);

  return (
    <div
      className="ub"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="group"
      aria-label="Latest updates"
    >
      {current.external ? (
        <a className="ub__pill" href={current.href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        <Link className="ub__pill" to={current.href}>
          {content}
        </Link>
      )}

      {count > 1 && (
        <div className="ub__controls">
          <button
            className="ub__nav"
            aria-label="Previous update"
            onClick={() => goTo(index - 1)}
          >
            <i className="fa-solid fa-chevron-left" />
          </button>
          <div className="ub__dots">
            {list.map((u, i) => (
              <button
                key={u.id}
                className={`ub__dot ${i === index ? 'is-active' : ''}`}
                aria-label={`Show update ${i + 1}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button
            className="ub__nav"
            aria-label="Next update"
            onClick={() => goTo(index + 1)}
          >
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      )}
    </div>
  );
}
