import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_CONFIG } from './supabase';

const SITE_ORIGIN = (import.meta.env.VITE_SITE_URL || APP_CONFIG.SITE_URL || 'https://csi.griet.ac.in').replace(/\/+$/, '');

export const DEFAULT_META = {
  title: 'Computer Society of India · GRIET',
  description:
    'Computer Society of India, Gokaraju Rangaraju Institute of Engineering and Technology — Where technology meets excellence. Events, reports, team, alumni, and certificates.',
  image: '/assets/og/og-csi-griet.png',
  themeColor: '#ffffff',
};

export const ROUTE_META = {
  '/': DEFAULT_META,
  '/events': {
    title: 'Events · CSI GRIET',
    description:
      'Explore hackathons, technical workshops, seminars, and flagship events organized by CSI GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/reports': {
    title: 'Event Reports · CSI GRIET',
    description:
      'Download official event summary reports and annual reports from Computer Society of India, GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/magazine': {
    title: 'CSI E-Magazine · CSI GRIET',
    description:
      'Read student-authored technical articles, interviews, and highlights in the CSI GRIET E-Magazine.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/team': {
    title: 'Our Team · CSI GRIET',
    description:
      'Meet the faculty coordinators, student leadership, and core organizing team of CSI GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/alumni': {
    title: 'Alumni · CSI GRIET',
    description:
      'Connect with past student leaders and contributors of the Computer Society of India GRIET chapter.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/certificates': {
    title: 'Certificates & Verification · CSI GRIET',
    description:
      'Download your official CSI GRIET event certificate PDF or verify any certificate using its ID or QR code.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/help': {
    title: 'Help & FAQ · CSI GRIET',
    description:
      'Guides for downloading certificates, event registration details, FAQs, and CSI GRIET support contacts.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  '/cyber-security': {
    title: 'CyberXplore · The Art of Breaking the Defense | CSI GRIET',
    description:
      '3-day CyberXplore workshop (Jan 20, 21 & 22). Real-world explanative & hands-on learning, followed by Day 3 CTF Challenges (Mode: Solo) with prizes worth ₹3,000.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  '/cyber-security/student/register': {
    title: 'Register for CyberXplore · CSI GRIET',
    description:
      'Register for CyberXplore (Jan 20, 21 & 22): Single Pass ₹250 or Bulk 3-Pass Pack ₹600 (save ₹150). Day 3 CTF Challenges run in Mode: Solo with prizes worth ₹3,000.',
    image: '/assets/og/og-cyberxplore-register.png',
    themeColor: '#000000',
  },
  '/cyber-security/status': {
    title: 'Verify Registration Status · CyberXplore | CSI GRIET',
    description:
      'Check whether your CyberXplore registration payment is Verified or Pending using your Registration Code.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  '/cyber-security/policies': {
    title: 'Data Privacy & Refund Policies · CyberXplore | CSI GRIET',
    description:
      'Read the official Data Privacy Policy, Refund & Cancellation Policy, and Organizing Committee contacts for CyberXplore.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
};

function resolveMeta(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (ROUTE_META[clean]) return ROUTE_META[clean];
  if (clean.startsWith('/cyber-security')) return ROUTE_META['/cyber-security'];
  if (clean.startsWith('/events/')) {
    return {
      title: 'Event Recap · CSI GRIET',
      description: 'Event highlights, gallery, and official details from CSI GRIET.',
      image: '/assets/og/og-csi-griet.png',
      themeColor: '#ffffff',
    };
  }
  if (clean.startsWith('/team/')) {
    return {
      title: 'Team Member Profile · CSI GRIET',
      description: 'Official member profile and chapter contributions at CSI GRIET.',
      image: '/assets/og/og-csi-griet.png',
      themeColor: '#ffffff',
    };
  }
  if (clean.startsWith('/certificates/verify/')) {
    return ROUTE_META['/certificates'];
  }
  return DEFAULT_META;
}

function setMetaTag(selector, attrName, attrValue, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Updates document <title>, description, Open Graph, Twitter Card,
 * and theme-color dynamically on every route navigation.
 */
export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveMeta(pathname);
    const origin = typeof window !== 'undefined' && /^https?:/.test(window.location.origin)
      ? window.location.origin
      : SITE_ORIGIN;
    const absoluteImage = `${origin}${meta.image}`;
    const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;

    document.title = meta.title;
    setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
    setMetaTag('meta[name="theme-color"]', 'name', 'theme-color', meta.themeColor);

    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', absoluteImage);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImage);
  }, [pathname]);

  return null;
}
