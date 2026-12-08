import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

function stripScripts(html) {
  return String(html || '').replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

const COLLAPSED_HEIGHT = 460;

function getBaseResetStyles(standalone = false) {
  const htmlOverflowRules = standalone
    ? `height: auto;
    min-height: 100%;
    overflow-x: clip;
    overflow-y: auto;`
    : `height: auto !important;
    min-height: 0 !important;
    overflow: hidden !important;`;

  return `
<style data-csi-magazine-base>
  html {
    margin: 0 !important;
    padding: 0 !important;
    background: #fffdf9;
    ${htmlOverflowRules}
  }
  body {
    margin: 0;
    padding: 20px 24px 24px;
    background: #fffdf9;
    color: #16181f;
    font-family: Georgia, 'Times New Roman', Times, serif;
    font-size: 17px;
    line-height: 1.75;
    -webkit-font-smoothing: antialiased;
    display: flow-root;
    box-sizing: border-box;
    height: auto !important;
    min-height: 0 !important;
    overflow-x: clip;
    overflow-y: visible;
  }
  :where(img, svg, video, iframe) {
    max-width: 100%;
    height: auto;
  }
  :where(table) {
    max-width: 100%;
    border-collapse: collapse;
  }
  :where(pre, code) {
    white-space: pre-wrap;
    word-break: break-word;
  }
  :where(a) {
    color: #0a2463;
  }
  html.is-wide body {
    padding-left: 24px !important;
    padding-right: 24px !important;
  }
  html.is-wide body > div,
  html.is-wide body > main,
  html.is-wide body > article,
  html.is-wide body > section,
  html.is-wide [style*="max-width"] {
    max-width: 100% !important;
  }
  @media (max-width: 768px) {
    html {
      padding: 0 !important;
    }
    body {
      padding: 12px 12px 20px !important;
      font-size: 16px;
    }
    body > div,
    body > main,
    body > article,
    body > section,
    [style*="max-width"] {
      max-width: 100% !important;
      width: auto !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      padding-left: 6px !important;
      padding-right: 6px !important;
      box-sizing: border-box !important;
    }
    [style*="column-count"],
    [style*="columns"] {
      column-count: 1 !important;
      columns: auto !important;
      column-gap: 0 !important;
    }
    [style*="grid-template-columns"] {
      grid-template-columns: minmax(0, 1fr) !important;
    }
  }
</style>
`;
}

/**
 * Wraps or augments uploaded HTML (with inline CSS or full document styles) so it renders
 * inside an isolated browser viewport or standalone tab without site-wide CSS overrides interfering.
 */
export function buildMagazineDocument(rawHtml, { standalone = false } = {}) {
  const baseStyles = getBaseResetStyles(standalone);
  const safeHtml = stripScripts(rawHtml).trim();
  if (!safeHtml) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />${baseStyles}</head><body><p style="color:#6b789f;font-family:system-ui,sans-serif;">No article body has been added to this edition yet.</p></body></html>`;
  }

  const isFullDoc = /<!doctype/i.test(safeHtml) || /<html[\s>]/i.test(safeHtml);
  if (isFullDoc) {
    if (/<head[\s>]/i.test(safeHtml)) {
      return safeHtml.replace(/<head([^>]*)>/i, `<head$1>${baseStyles}`);
    }
    return safeHtml.replace(/<html([^>]*)>/i, `<html$1><head>${baseStyles}</head>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <base target="_blank" />
  ${baseStyles}
</head>
<body>${safeHtml}</body>
</html>`;
}

export default function MagazineHtmlFrame({ html, title, wide, onToggleWide, onShare, copied }) {
  const readerRef = useRef(null);
  const iframeRef = useRef(null);
  const cleanupRef = useRef(null);
  const [height, setHeight] = useState(320);
  const [expanded, setExpanded] = useState(false);

  const srcDoc = useMemo(() => buildMagazineDocument(html), [html]);

  const measureHeight = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    try {
      const doc = frame.contentDocument || frame.contentWindow?.document;
      if (!doc || !doc.body) return;
      if (doc.documentElement) doc.documentElement.scrollTop = 0;
      doc.body.scrollTop = 0;
      const bodyRectH = doc.body.getBoundingClientRect().height || 0;
      const bodyScrollH = doc.body.scrollHeight || 0;
      const next = Math.max(Math.ceil(Math.max(bodyRectH, bodyScrollH)), 120);
      setHeight((prev) => (prev === next ? prev : next));
    } catch {
      /* fallback height stays active if document is inaccessible */
    }
  }, []);

  const syncWideClass = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    try {
      const root = frame.contentDocument?.documentElement;
      const isMobileViewport = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
      if (root) root.classList.toggle('is-wide', !!wide && !isMobileViewport);
    } catch {
      /* ignore */
    }
  }, [wide]);

  const handleLoad = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    syncWideClass();
    measureHeight();
    const frame = iframeRef.current;
    if (!frame) return;

    try {
      const doc = frame.contentDocument;
      if (!doc) return;

      const onImgLoad = () => measureHeight();
      const imgs = Array.from(doc.querySelectorAll('img'));
      imgs.forEach((img) => {
        if (!img.complete) img.addEventListener('load', onImgLoad, { once: true });
      });

      if (doc.fonts?.ready) {
        doc.fonts.ready.then(measureHeight).catch(() => {});
      }

      let ro;
      if (typeof ResizeObserver !== 'undefined' && doc.body) {
        ro = new ResizeObserver(measureHeight);
        ro.observe(doc.body);
      }

      const timer = window.setTimeout(measureHeight, 350);
      cleanupRef.current = () => {
        window.clearTimeout(timer);
        if (ro) ro.disconnect();
        imgs.forEach((img) => img.removeEventListener('load', onImgLoad));
      };
    } catch {
      /* ignore */
    }
  }, [measureHeight, syncWideClass]);

  useEffect(() => () => {
    if (cleanupRef.current) cleanupRef.current();
  }, []);

  useEffect(() => {
    syncWideClass();
    const frameId = window.requestAnimationFrame(measureHeight);
    const timerId = window.setTimeout(measureHeight, 340);
    const handleResize = () => {
      syncWideClass();
      measureHeight();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
    };
  }, [measureHeight, syncWideClass, wide]);

  const openInBrowserTab = () => {
    const standaloneDoc = buildMagazineDocument(html, { standalone: true });
    const blob = new Blob([standaloneDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev;
      if (prev) {
        window.requestAnimationFrame(() => {
          readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.requestAnimationFrame(measureHeight);
        window.setTimeout(measureHeight, 220);
      }
      return next;
    });
  };

  const canCollapse = height > COLLAPSED_HEIGHT + 60;
  const isCollapsed = canCollapse && !expanded;

  return (
    <div className="mag-reader" ref={readerRef}>
      <div className="mag-reader-tools">
        <button
          type="button"
          className="mag-tool-btn mag-tool-btn--wide"
          onClick={onToggleWide}
          aria-pressed={wide}
        >
          <i className={`fa-solid ${wide ? 'fa-compress' : 'fa-expand'}`} aria-hidden="true" />
          {wide ? 'Standard width' : 'Wide view'}
        </button>
        <button
          type="button"
          className="mag-tool-btn"
          onClick={openInBrowserTab}
        >
          <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
          Open in tab
        </button>
        {onShare && (
          <button
            type="button"
            className={`mag-tool-btn${copied ? ' is-copied' : ''}`}
            onClick={onShare}
          >
            <i className={`fa-solid ${copied ? 'fa-check' : 'fa-share-nodes'}`} aria-hidden="true" />
            {copied ? 'Copied' : 'Share'}
          </button>
        )}
      </div>

      <div
        className={`mag-reader-viewport${isCollapsed ? ' is-collapsed' : ''}`}
        style={isCollapsed ? { maxHeight: `${COLLAPSED_HEIGHT}px` } : undefined}
      >
        <iframe
          ref={iframeRef}
          title={title ? `${title} — CSI E-Magazine` : 'CSI E-Magazine article'}
          srcDoc={srcDoc}
          sandbox="allow-same-origin"
          scrolling="no"
          onLoad={handleLoad}
          className="mag-reader-frame"
          style={{ height: `${height}px` }}
        />
        {isCollapsed && <div className="mag-reader-fade" aria-hidden="true" />}
      </div>

      {canCollapse && (
        <div className="mag-readmore-wrap">
          <button
            type="button"
            className="mag-readmore-btn"
            onClick={toggleExpanded}
            aria-expanded={expanded}
          >
            {expanded ? 'Show less' : 'Read more'}
            <i className={`fa-solid ${expanded ? 'fa-chevron-up' : 'fa-chevron-down'}`} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
