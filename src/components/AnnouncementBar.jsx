import { useEffect, useState } from 'react';
import { sb } from '../lib/supabase';

const defaultAnnouncement = {
  message: 'Welcome to CSI GRIET',
  link_label: '',
  link_url: '',
};

function safeLink(url) {
  if (typeof url !== 'string' || !url.trim() || url.trim().startsWith('//')) return '';
  try {
    const parsed = new URL(url, window.location.origin);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}

export default function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState(defaultAnnouncement);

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
        if (active && data?.message?.trim()) setAnnouncement(data);
      })
      .catch((error) => {
        console.error('Site announcement failed to load:', error.message);
      });

    return () => { active = false; };
  }, []);

  const href = safeLink(announcement.link_url);
  const external = href && new URL(href).origin !== window.location.origin;

  return (
    <aside className="site-announcement" aria-label="Site announcement">
      <div className="site-announcement-inner">
        <div className="site-announcement-message" aria-live="polite">
          <span className="site-announcement-label">
            <span className="site-announcement-pulse" aria-hidden="true" />
            CSI GRIET
          </span>
          <span>{announcement.message}</span>
        </div>
        {href && announcement.link_label && (
          <a
            className="site-announcement-link"
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
          >
            {announcement.link_label}
            <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </a>
        )}
      </div>
    </aside>
  );
}
