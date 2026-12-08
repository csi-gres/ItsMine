import { useId } from 'react';
import { asset } from '../lib/asset';

const UNIFIED_PALETTE = {
  primary: '#5b1224',
  accent: '#a6771a',
  accentSoft: '#d4af52',
};

export const AWARD_TEMPLATE_CONFIG = {
  first: {
    ...UNIFIED_PALETTE,
    title: 'CERTIFICATE OF ACHIEVEMENT',
    presented: 'This Honor is Proudly Conferred Upon',
    forText: 'in recognition of securing First Place in the event',
    skills: 'Awarded for demonstrating exceptional technical mastery, creative innovation, and outstanding competitive excellence.',
    sealRank: '1ST',
    sealSub: 'PLACE',
  },
  second: {
    ...UNIFIED_PALETTE,
    title: 'CERTIFICATE OF ACHIEVEMENT',
    presented: 'This Honor is Proudly Conferred Upon',
    forText: 'in recognition of securing Second Place in the event',
    skills: 'Awarded for demonstrating remarkable technical proficiency, analytical rigor, and commendable merit.',
    sealRank: '2ND',
    sealSub: 'PLACE',
  },
  third: {
    ...UNIFIED_PALETTE,
    title: 'CERTIFICATE OF ACHIEVEMENT',
    presented: 'This Honor is Proudly Conferred Upon',
    forText: 'in recognition of securing Third Place in the event',
    skills: 'Awarded for demonstrating strong technical capability, dedication, and noteworthy performance.',
    sealRank: '3RD',
    sealSub: 'PLACE',
  },
  appreciation: {
    ...UNIFIED_PALETTE,
    title: 'CERTIFICATE OF APPRECIATION',
    presented: 'This Certificate is Gratefully Presented To',
    forText: 'in sincere appreciation of valuable contribution and dedication in',
    skills: 'Recognized for exemplary commitment, collaborative leadership, and meaningful impact toward the chapter’s success.',
    sealRank: 'MERIT',
    sealSub: '',
  },
};

/** Gold filigree corner artwork aligned to each corner via 90-degree rotations from top-right. */
export function CornerOrnament({ position }) {
  return (
    <img
      src={asset('/assets/images/cert-corner-gold.png')}
      alt=""
      className={`ca4-corner ca4-corner--${position}`}
      aria-hidden="true"
    />
  );
}

/** Tapered header divider with centered diamond crest. */
export function AwardDivider({ primary, accent }) {
  return (
    <div className="ca4-award-divider" aria-hidden="true">
      <span className="ca4-award-divider-line" />
      <svg viewBox="0 0 44 16" width="44" height="16" className="ca4-award-divider-gem">
        <polygon points="22,1 29,8 22,15 15,8" fill={accent} />
        <polygon points="22,4 26,8 22,12 18,8" fill="#ffffff" />
        <polygon points="9,4 12,8 9,12 6,8" fill={primary} opacity="0.7" />
        <polygon points="35,4 38,8 35,12 32,8" fill={primary} opacity="0.7" />
      </svg>
      <span className="ca4-award-divider-line" />
    </div>
  );
}

/** Delicate SVG flourish directly under the recipient's calligraphic name. */
export function NameFlourish({ primary, accent }) {
  return (
    <svg className="ca4-name-flourish" viewBox="0 0 360 14" width="260" height="10" aria-hidden="true">
      <line x1="8" y1="7" x2="156" y2="7" stroke={accent} strokeWidth="0.95" opacity="0.55" />
      <line x1="204" y1="7" x2="352" y2="7" stroke={accent} strokeWidth="0.95" opacity="0.55" />
      <polygon points="180,2 186,7 180,12 174,7" fill={accent} />
      <circle cx="165" cy="7" r="1.8" fill={primary} opacity="0.65" />
      <circle cx="195" cy="7" r="1.8" fill={primary} opacity="0.65" />
    </svg>
  );
}

function buildStarburstPoints(cx, cy, outerR, innerR, spikes) {
  const pts = [];
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

const SEAL_PALETTES = {
  first: {
    rimStart: '#f8e69a',
    rimMid: '#d4a328',
    rimEnd: '#8b6105',
    coreStart: '#741930',
    coreEnd: '#3f0b18',
    ring: '#f3d473',
    text: '#fdf0b5',
    sub: '#e2bf58',
    ribbon: '#9e6f06',
  },
  second: {
    rimStart: '#f8fafc',
    rimMid: '#cbd5e1',
    rimEnd: '#64748b',
    coreStart: '#6d182d',
    coreEnd: '#3b0a17',
    ring: '#e2e8f0',
    text: '#ffffff',
    sub: '#cbd5e1',
    ribbon: '#475569',
  },
  third: {
    rimStart: '#f4d2af',
    rimMid: '#c67d44',
    rimEnd: '#733812',
    coreStart: '#6d182d',
    coreEnd: '#3b0a17',
    ring: '#eab98a',
    text: '#fbe4ca',
    sub: '#dea572',
    ribbon: '#7c3c13',
  },
  appreciation: {
    rimStart: '#f4d67c',
    rimMid: '#c69322',
    rimEnd: '#7d5608',
    coreStart: '#7d1b38',
    coreEnd: '#430b1c',
    ring: '#f0ce70',
    text: '#fff4d1',
    sub: '#ebd083',
    ribbon: '#5b1224',
  },
};

/** Official embossed-style vector seal for the footer of award and appreciation certificates. */
export function AwardSeal({ template, rankLabel, subLabel }) {
  const uid = useId().replace(/:/g, '');
  const palette = SEAL_PALETTES[template] || SEAL_PALETTES.first;
  const burstPoints = buildStarburstPoints(60, 56, 46, 40.5, 24);

  return (
    <div className="ca4-seal-wrap" aria-hidden="true">
      <svg viewBox="0 0 120 128" width="98" height="104" className="ca4-seal-svg">
        <defs>
          <linearGradient id={`rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.rimStart} />
            <stop offset="50%" stopColor={palette.rimMid} />
            <stop offset="100%" stopColor={palette.rimEnd} />
          </linearGradient>
          <radialGradient id={`core-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={palette.coreStart} />
            <stop offset="100%" stopColor={palette.coreEnd} />
          </radialGradient>
        </defs>

        {/* Bottom crossed ribbons */}
        <polygon points="36,88 52,92 42,124 34,114 22,120" fill={palette.ribbon} />
        <polygon points="84,88 68,92 78,124 86,114 98,120" fill={palette.ribbon} />
        <polygon points="36,88 45,90 36,118 32,113" fill={`url(#rim-${uid})`} opacity="0.45" />
        <polygon points="84,88 75,90 84,118 88,113" fill={`url(#rim-${uid})`} opacity="0.45" />

        {/* Outer metallic starburst coin */}
        <polygon points={burstPoints} fill={`url(#rim-${uid})`} className="ca4-seal-burst" />
        <circle cx="60" cy="56" r="37" fill={`url(#core-${uid})`} stroke={palette.ring} strokeWidth="1.8" />
        <circle
          cx="60"
          cy="56"
          r="32.5"
          fill="none"
          stroke={palette.ring}
          strokeWidth="0.9"
          strokeDasharray="2.5 2.5"
          opacity="0.85"
          className="ca4-seal-ring"
        />

        {/* Top 5-point star emblem */}
        <polygon
          points="60,28 62.1,32.6 67,33.2 63.3,36.6 64.3,41.5 60,39 55.7,41.5 56.7,36.6 53,33.2 57.9,32.6"
          fill={palette.ring}
        />

        {/* Rank / Merit text */}
        <text
          x="60"
          y={!subLabel ? '63' : rankLabel.length > 3 ? '59' : '61'}
          textAnchor="middle"
          fill={palette.text}
          fontFamily="Geist, system-ui, sans-serif"
          fontWeight="800"
          fontSize={!subLabel ? '13.5' : rankLabel.length > 3 ? '12.5' : '17'}
          letterSpacing={!subLabel ? '1.6' : '1'}
        >
          {rankLabel}
        </text>
        {subLabel && (
          <text
            x="60"
            y="73"
            textAnchor="middle"
            fill={palette.sub}
            fontFamily="Geist, system-ui, sans-serif"
            fontWeight="700"
            fontSize="7.5"
            letterSpacing="2.4"
          >
            {subLabel}
          </text>
        )}

        {/* Bottom mini stars */}
        <circle cx="48" cy="80" r="1.4" fill={palette.ring} />
        <circle cx="60" cy="82" r="1.7" fill={palette.ring} />
        <circle cx="72" cy="80" r="1.4" fill={palette.ring} />
      </svg>
    </div>
  );
}

const COORDINATOR_SIGN_PATH =
  'M108.5,16.1Q108.9,16.0 112.0,15.7Q115.0,15.4 115.5,15.5Q116.0,15.6 116.2,15.8Q116.3,16.0 116.4,16.5Q116.5,17.0 114.8,19.1Q113.0,21.1 102.3,29.1Q91.5,37.0 91.8,37.3Q92.0,37.7 101.5,35.2Q111.0,32.7 123.0,30.2Q135.0,27.7 137.0,27.4Q139.0,27.1 139.3,27.5Q139.7,28.0 138.8,28.7Q138.0,29.3 119.5,33.5Q101.0,37.7 92.0,40.6Q83.0,43.5 82.5,43.5Q82.0,43.4 81.8,43.2Q81.6,43.0 81.6,42.5Q81.6,42.0 82.8,40.8Q84.0,39.7 97.8,29.3Q111.6,19.0 111.3,18.5Q111.0,18.1 104.5,18.9Q98.0,19.7 95.5,22.1Q93.0,24.5 92.0,24.9Q91.0,25.2 89.5,25.0Q88.0,24.8 86.0,26.5Q84.0,28.1 82.0,27.9Q80.0,27.7 78.5,29.0Q77.0,30.3 75.0,29.8Q73.0,29.3 71.5,30.4Q70.0,31.6 69.5,31.6Q69.0,31.6 68.5,31.5Q68.0,31.5 66.5,32.1Q65.0,32.8 63.5,32.6Q62.0,32.3 60.5,31.4Q59.0,30.6 58.7,30.8Q58.3,31.0 59.0,32.0Q59.6,33.0 59.3,34.0Q59.0,35.1 58.5,35.3Q58.0,35.6 57.5,35.6Q57.0,35.6 55.5,35.0Q54.0,34.5 53.2,35.3Q52.4,36.0 51.7,37.8Q51.0,39.5 50.5,39.5Q50.0,39.5 49.8,39.2Q49.6,39.0 50.1,36.5Q50.7,34.0 51.3,33.3Q52.0,32.6 53.7,32.3Q55.4,32.0 55.9,30.5Q56.5,29.0 55.9,26.5Q55.3,24.0 56.2,23.1Q57.0,22.2 57.5,22.1Q58.0,22.1 58.5,22.2Q59.0,22.4 59.6,23.2Q60.2,24.0 60.1,26.2Q60.0,28.3 62.5,29.4Q65.0,30.5 65.4,30.2Q65.8,30.0 65.9,29.9Q66.0,29.7 66.5,28.0Q67.0,26.4 68.0,27.5Q69.0,28.7 70.5,27.1Q72.0,25.4 73.5,26.5Q75.0,27.5 75.5,27.6Q76.0,27.8 76.5,27.6Q77.0,27.5 78.0,25.5Q79.0,23.4 79.5,23.2Q80.0,23.1 81.0,24.3Q82.0,25.5 82.5,25.6Q83.0,25.7 83.5,25.6Q84.0,25.5 85.0,24.7Q86.0,23.8 87.0,22.0Q88.0,20.2 89.5,21.4Q91.0,22.6 94.0,20.1Q97.0,17.6 102.5,16.9Q108.0,16.2 108.5,16.1Z M78.1,19.5Q78.2,19.0 78.6,18.7Q79.0,18.4 79.5,18.6Q80.0,18.8 80.1,18.9Q80.2,19.0 80.3,19.5Q80.4,20.0 80.2,20.3Q80.0,20.6 79.5,20.7Q79.0,20.9 78.5,20.4Q78.0,19.9 78.1,19.5Z M37.5,21.5Q37.8,21.0 38.9,20.5Q40.0,20.1 40.5,20.1Q41.0,20.1 41.5,20.3Q42.0,20.4 43.1,21.2Q44.1,22.0 44.4,22.5Q44.6,23.0 44.8,23.5Q44.9,24.0 44.6,26.5Q44.4,29.0 43.2,31.0Q42.0,33.0 43.2,38.0Q44.4,43.0 44.4,43.5Q44.3,44.0 44.2,44.2Q44.0,44.4 43.5,44.6Q43.0,44.8 42.4,43.9Q41.8,43.0 40.9,39.8Q40.0,36.6 39.5,36.5Q39.0,36.4 38.8,36.7Q38.5,37.0 38.3,37.2Q38.0,37.5 37.6,37.2Q37.3,37.0 38.0,35.0Q38.7,33.0 37.7,29.5Q36.8,26.0 36.9,24.0Q37.1,22.0 37.5,21.5Z M39.2,23.4Q39.3,23.0 39.7,22.7Q40.0,22.5 40.5,22.5Q41.0,22.5 41.7,23.3Q42.5,24.0 42.4,25.5Q42.4,27.0 41.7,28.5Q41.0,30.1 40.0,26.9Q39.0,23.7 39.2,23.4Z M23.2,32.0Q23.5,32.0 24.7,32.2Q26.0,32.5 26.6,33.2Q27.3,34.0 26.8,35.5Q26.4,37.0 26.2,37.2Q26.0,37.4 25.5,37.5Q25.0,37.6 24.6,37.3Q24.2,37.0 24.1,35.7Q24.0,34.4 23.5,34.5Q23.0,34.5 22.5,34.6Q22.0,34.8 20.0,36.4Q17.9,38.0 16.0,40.5Q14.1,43.0 14.5,43.3Q15.0,43.6 19.5,42.5Q24.0,41.3 24.5,41.3Q25.0,41.3 25.5,41.7Q25.9,42.0 25.8,42.5Q25.6,43.0 20.8,44.3Q16.0,45.6 14.8,46.3Q13.6,47.0 13.3,48.0Q12.9,49.0 14.1,50.0Q15.2,51.0 16.6,51.3Q18.0,51.6 20.5,51.4Q23.0,51.2 26.0,49.9Q29.0,48.6 29.5,48.5Q30.0,48.5 30.2,48.8Q30.5,49.0 30.4,49.5Q30.4,50.0 26.7,51.7Q23.0,53.5 20.5,53.7Q18.0,54.0 16.0,53.6Q14.0,53.2 12.3,51.6Q10.6,50.0 10.6,47.5Q10.7,45.0 13.2,41.0Q15.7,37.0 18.3,34.8Q21.0,32.7 21.5,32.5Q22.0,32.4 22.5,32.2Q23.0,32.1 23.2,32.0Z M29.5,41.5Q29.6,41.0 29.8,40.8Q30.0,40.6 30.5,40.4Q31.0,40.3 31.5,40.7Q31.9,41.0 31.9,41.5Q31.9,42.0 31.4,42.4Q31.0,42.7 30.5,42.6Q30.0,42.6 29.7,42.3Q29.5,42.0 29.5,41.5Z';

/** Inline vector coordinator signature so no standalone signature image file is exposed. */
export function CoordinatorSignature() {
  return (
    <svg
      viewBox="8 13 134 43"
      width="128"
      height="41"
      className="ca4-sig-svg"
      role="img"
      aria-label="Poornima Ediga signature"
    >
      <path d={COORDINATOR_SIGN_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
