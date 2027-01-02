/**
 * Post-build generator creating lightweight static HTML entry pages for every
 * shareable route so non-JS social crawlers (WhatsApp, LinkedIn, Telegram, X,
 * Discord) display each page's OWN title, description, and 1200x630 OG image
 * while human browsers redirect instantaneously to the HashRouter route.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://csi.griet.ac.in').replace(/\/+$/, '');

const PAGES = [
  {
    route: 'cyber-security',
    title: 'CyberXplore · The Art of Breaking the Defense | CSI GRIET',
    description:
      '3-day CyberXplore workshop (Jan 20, 21 & 22). Real-world explanative & hands-on learning, followed by Day 3 CTF Challenges (Mode: Solo) with prizes worth ₹3,000.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  {
    route: 'cybersecurity',
    redirectTo: 'cyber-security',
    title: 'CyberXplore · The Art of Breaking the Defense | CSI GRIET',
    description:
      '3-day CyberXplore workshop (Jan 20, 21 & 22). Real-world explanative & hands-on learning, followed by Day 3 CTF Challenges (Mode: Solo) with prizes worth ₹3,000.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  {
    route: 'cyber-security/student/register',
    title: 'Register for CyberXplore · CSI GRIET',
    description:
      'Register for CyberXplore (Jan 20, 21 & 22): Single Pass ₹250 or Bulk 3-Pass Pack ₹600 (save ₹150). Day 3 CTF Challenges run in Mode: Solo with prizes worth ₹3,000.',
    image: '/assets/og/og-cyberxplore-register.png',
    themeColor: '#000000',
  },
  {
    route: 'cyber-security/status',
    title: 'Verify Registration Status · CyberXplore | CSI GRIET',
    description:
      'Check whether your CyberXplore registration payment is Verified or Pending using your Registration Code.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  {
    route: 'cyber-security/policies',
    title: 'Data Privacy & Refund Policies · CyberXplore | CSI GRIET',
    description:
      'Official Data Privacy Policy, Refund & Cancellation Policy, and Organizing Committee contacts for CyberXplore.',
    image: '/assets/og/og-cyberxplore.png',
    themeColor: '#000000',
  },
  {
    route: 'events',
    title: 'Events · CSI GRIET',
    description:
      'Explore hackathons, technical workshops, seminars, and flagship events organized by CSI GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'reports',
    title: 'Event Reports · CSI GRIET',
    description:
      'Download official event summary reports and annual reports from Computer Society of India, GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'magazine',
    title: 'CSI E-Magazine · CSI GRIET',
    description:
      'Read student-authored technical articles, interviews, and highlights in the CSI GRIET E-Magazine.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'team',
    title: 'Our Team · CSI GRIET',
    description:
      'Meet the faculty coordinators, student leadership, and core organizing team of CSI GRIET.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'alumni',
    title: 'Alumni · CSI GRIET',
    description:
      'Connect with past student leaders and contributors of the Computer Society of India GRIET chapter.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'certificates',
    title: 'Certificates & Verification · CSI GRIET',
    description:
      'Download your official CSI GRIET event certificate PDF or verify any certificate using its ID or QR code.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
  {
    route: 'help',
    title: 'Help & FAQ · CSI GRIET',
    description:
      'Guides for downloading certificates, event registration details, FAQs, and CSI GRIET support contacts.',
    image: '/assets/og/og-csi-griet.png',
    themeColor: '#ffffff',
  },
];

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

for (const page of PAGES) {
  const hashTarget = `#/${page.redirectTo || page.route}`;
  const canonicalUrl = `${SITE_URL}/${page.route}`;
  const imageUrl = `${SITE_URL}${page.image}`;
  const outDir = path.join(DIST_DIR, page.route);
  fs.mkdirSync(outDir, { recursive: true });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeAttr(page.title)}</title>
<meta name="description" content="${escapeAttr(page.description)}" />
<meta name="theme-color" content="${escapeAttr(page.themeColor)}" />
<link rel="icon" type="image/png" href="/assets/images/csi-logo.png" />
<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="CSI GRIET" />
<meta property="og:title" content="${escapeAttr(page.title)}" />
<meta property="og:description" content="${escapeAttr(page.description)}" />
<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
<meta property="og:image" content="${escapeAttr(imageUrl)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeAttr(page.title)}" />
<meta name="twitter:description" content="${escapeAttr(page.description)}" />
<meta name="twitter:image" content="${escapeAttr(imageUrl)}" />
<script>
  (function () {
    var target = '/${hashTarget}' + (window.location.search || '');
    window.location.replace(target);
  })();
</script>
</head>
<body style="background:${page.themeColor};color:${page.themeColor === '#000000' ? '#fff' : '#0a2463'};font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
  <noscript>
    <h1>${escapeAttr(page.title)}</h1>
    <p>${escapeAttr(page.description)}</p>
    <a href="/${escapeAttr(hashTarget)}">Open Page</a>
  </noscript>
</body>
</html>
`;

  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

console.log(`Generated ${PAGES.length} static OG preview pages in dist/`);
