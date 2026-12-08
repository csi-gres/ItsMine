import { useCallback, useEffect, useRef, useState } from 'react';
import { Skeleton } from './Skeleton';

const VISIBLE = 4;

const AUTOPLAY_MS = 4500;
const colorCache = new Map(); // src -> css colour string (or null when the image can't be read)

/** Average colour of an image (saturated pixels weigh more), softened into a pastel that keeps navy text readable. */
function tintFromImage(src) {
  if (colorCache.has(src)) return Promise.resolve(colorCache.get(src));
  return new Promise((resolve) => {
    const done = (value) => { colorCache.set(src, value); resolve(value); };
    const img = new Image();
    img.crossOrigin = 'anonymous'; // needed to read pixels; the visible <img> is untouched
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0; let g = 0; let b = 0; let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          const max = Math.max(data[i], data[i + 1], data[i + 2]);
          const min = Math.min(data[i], data[i + 1], data[i + 2]);
          const weight = 0.15 + (max - min) / 255; // favour colourful pixels over grey ones
          r += data[i] * weight; g += data[i + 1] * weight; b += data[i + 2] * weight; total += weight;
        }
        r /= total; g /= total; b /= total;
        const max = Math.max(r, g, b) / 255; const min = Math.min(r, g, b) / 255;
        const d = max - min; let h = 0;
        if (d) {
          if (max === r / 255) h = ((g - b) / 255 / d) % 6;
          else if (max === g / 255) h = (b - r) / 255 / d + 2;
          else h = (r - g) / 255 / d + 4;
        }
        h = Math.round((h * 60 + 360) % 360);
        const s = Math.min(70, Math.round(d * 100 + 18));
        done(`hsl(${h} ${s}% 88%)`);
      } catch {
        done(null); // canvas tainted (no CORS headers) -> keep the default colour
      }
    };
    img.onerror = () => done(null);
    img.src = src;
  });
}

/**
 * Side-deck gallery: the active photo sits in front, the next ones peek out to the right.
 * Reused on the home page and on the event-detail page (pass title / note / alt to reword it).
 * With `autoPlay` the deck advances by itself; it pauses on hover / focus / touch and when the
 * tab is hidden, and never autoplays for people who prefer reduced motion.
 */
export default function MemoryDeck({
  images = [],
  loading = false,
  title = 'Moments that define us',
  note = 'A look back at the events, late nights and people that built this chapter.',
  label = 'Club memories gallery',
  alt = 'CSI GRIET event memory',
  autoPlay = false,
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tint, setTint] = useState(null);
  const touchX = useRef(null);
  const total = images.length;
  const canAutoPlay = autoPlay && !loading && total > 1
    && !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const go = useCallback((step) => {
    if (!total) return;
    setActive((current) => (current + step + total) % total);
  }, [total]);

  useEffect(() => { if (active >= total) setActive(0); }, [total, active]);

  // Section background follows the colours of the photo that is currently in front
  const frontImage = images[active];
  useEffect(() => {
    if (loading || !frontImage) return undefined;
    let live = true;
    tintFromImage(frontImage).then((color) => { if (live) setTint(color); });
    const next = images[(active + 1) % total];
    if (next) tintFromImage(next); // warm the cache so the next change is instant
    return () => { live = false; };
  }, [loading, frontImage, active, images, total]);

  // `active` is a dependency so the timer restarts after every manual change (and the progress bar stays in sync)
  useEffect(() => {
    if (!canAutoPlay || paused) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) go(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [canAutoPlay, paused, active, go]);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
  };

  return (
    <section
      className={`memories-section deck-section${paused ? ' is-paused' : ''}`}
      aria-label={label}
      style={tint ? { '--deck-bg': tint } : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container deck">
        <div className="deck-side">
          <h2 className="deck-title">{title}</h2>
          {note && <p className="deck-note">{note}</p>}
          {loading ? (
            <div className="deck-side-sk" aria-hidden="true">
              <Skeleton h="14px" w="88px" radius="0" />
              <Skeleton h="44px" w="104px" radius="0" style={{ marginTop: 22 }} />
            </div>
          ) : (
            <div className="deck-controls">
              <span className="deck-count" aria-live="polite">{String(active + 1).padStart(2, '0')}<em> / {String(total).padStart(2, '0')}</em></span>
              <div className="deck-buttons">
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo"><i className="fa-solid fa-arrow-left" aria-hidden="true" /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo"><i className="fa-solid fa-arrow-right" aria-hidden="true" /></button>
              </div>
            </div>
          )}
          {!loading && canAutoPlay && !paused && <div className="deck-progress" key={active} aria-hidden="true" />}
        </div>

        <div
          className="deck-stage"
          tabIndex={loading ? -1 : 0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Photo deck"
          aria-busy={loading || undefined}
          onKeyDown={onKeyDown}
          onTouchStart={(event) => { touchX.current = event.touches[0].clientX; setPaused(true); }}
          onTouchEnd={(event) => {
            if (touchX.current == null) return;
            const delta = event.changedTouches[0].clientX - touchX.current;
            if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
            touchX.current = null;
            setPaused(false);
          }}
        >
          {loading ? (
            Array.from({ length: 3 }, (_, depth) => (
              <div className="deck-card deck-card--sk" style={{ '--depth': 2 - depth }} key={depth} aria-hidden="true">
                <Skeleton h="100%" w="100%" radius="0" />
              </div>
            ))
          ) : images.map((image, index) => {
            const depth = (index - active + total) % total;
            const shown = depth < VISIBLE;
            return (
              <button
                type="button"
                key={`${image}-${index}`}
                className={`deck-card${depth === 0 ? ' is-front' : ''}`}
                style={{ '--depth': depth, '--shown': shown ? 1 : 0, zIndex: total - depth }}
                onClick={() => (depth === 0 ? go(1) : setActive(index))}
                tabIndex={shown ? 0 : -1}
                aria-hidden={!shown}
                aria-label={depth === 0 ? `Photo ${index + 1} of ${total}. Show next photo` : `Bring photo ${index + 1} to the front`}
              >
                <img src={image} alt={alt} loading="lazy" draggable="false" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
