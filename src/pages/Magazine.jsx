import { useEffect, useMemo, useRef, useState } from 'react';
import { useHref, useNavigate, useParams } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { formatEventDate } from '../lib/dates';
import { Skeleton, SkeletonText } from '../components/Skeleton';
import MagazineHtmlFrame from '../components/MagazineHtmlFrame';
import '../styles/magazine.css';

const CACHE_KEY = 'csi_magazines_v2';

function MagazineSkeleton() {
  return (
    <div className="mag-lead mag-lead--sk" aria-busy="true" aria-label="Loading CSI E-Magazine">
      <div className="mag-lead-copy">
        <Skeleton h="12px" w="140px" radius="0" />
        <Skeleton h="40px" w="92%" radius="0" style={{ marginTop: 14 }} />
        <Skeleton h="40px" w="68%" radius="0" style={{ marginTop: 8 }} />
        <SkeletonText lines={3} lastWidth="78%" style={{ marginTop: 18 }} />
      </div>
      <div className="mag-lead-media">
        <Skeleton h="100%" w="100%" radius="0" className="mag-sk-img" />
      </div>
    </div>
  );
}

export default function Magazine() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const cached = cache.get(CACHE_KEY);
  const [issues, setIssues] = useState(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState('');
  const [wideView, setWideView] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    sb.from('magazines')
      .select('id,slug,title,author,description,image_url,info,edition,published_at,created_at')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        const rows = data || [];
        cache.set(CACHE_KEY, rows);
        if (active) {
          setIssues(rows);
          setError('');
          setLoading(false);
        }
      })
      .catch((loadError) => {
        console.error('CSI E-Magazine failed to load:', loadError.message);
        if (active) {
          if (!cached) setError(loadError.message);
          setLoading(false);
        }
      });

    return () => { active = false; };
  }, []);

  const activeIssue = useMemo(() => {
    if (!issues.length) return null;
    if (!issueId) return issues[0];
    return (
      issues.find((item) => item.slug === issueId || String(item.id) === issueId)
      || issues[0]
    );
  }, [issues, issueId]);

  const previousIssues = useMemo(
    () => (activeIssue ? issues.filter((item) => item.id !== activeIssue.id) : []),
    [issues, activeIssue],
  );

  const activeDate = activeIssue?.published_at || activeIssue?.created_at;
  const formattedDate = activeDate
    ? formatEventDate(activeDate, { year: 'numeric', month: 'long', day: 'numeric' })
    : formatEventDate(new Date().toISOString(), { year: 'numeric', month: 'long', day: 'numeric' });

  const issueHref = useHref(
    activeIssue ? `/magazine/${encodeURIComponent(activeIssue.slug || activeIssue.id)}` : '/magazine',
  );
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return issueHref;
    return new URL(issueHref, window.location.href).href;
  }, [issueHref]);

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
  }, []);

  useEffect(() => {
    setCopied(false);
  }, [activeIssue?.id]);

  const copyShareLink = async () => {
    if (!shareUrl) return;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        ok = document.execCommand('copy');
        document.body.removeChild(input);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShare = async () => {
    if (!activeIssue) return;
    if (canNativeShare) {
      try {
        await navigator.share({
          title: `${activeIssue.title} — CSI E-Magazine`,
          text: activeIssue.description || `Read "${activeIssue.title}" on CSI GRIET E-Magazine.`,
          url: shareUrl,
        });
        return;
      } catch (shareError) {
        if (shareError?.name === 'AbortError') return;
      }
    }
    await copyShareLink();
  };

  const shareText = activeIssue
    ? `${activeIssue.title}${activeIssue.author ? ` by ${activeIssue.author}` : ''} — CSI GRIET E-Magazine`
    : 'CSI GRIET E-Magazine';
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const linkedinShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  const selectIssue = (item) => {
    navigate(`/magazine/${encodeURIComponent(item.slug || item.id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="mag-page">
      <div className={`container mag-shell${wideView ? ' is-wide' : ''}`}>
        <header className="mag-masthead">
          <div className="mag-dateline">
            <span>{activeIssue?.edition || 'CSI GRIET · TECH PUBLICATION'}</span>
            <span>{formattedDate}</span>
          </div>

          <h1 className="mag-masthead-title">CSI E-Magazine</h1>

          <p className="mag-tagline">
            Where Code Meets Chronicle — Exploring AI, Systems &amp; Campus Innovation at GRIET.
          </p>
        </header>

        {loading && <MagazineSkeleton />}

        {!loading && error && (
          <div className="mag-empty" role="alert">
            <h2>Magazine edition unavailable</h2>
            <p>Could not load editions ({error}). Ensure <code>supabase/magazine_schema.sql</code> has been run in Supabase.</p>
          </div>
        )}

        {!loading && !error && !activeIssue && (
          <div className="mag-empty">
            <h2>First edition coming soon.</h2>
            <p>
              Publish an issue from the Magazine Admin or add a row to <code>public.magazines</code> with <code>title</code>, <code>author</code>, <code>description</code>, <code>image_url</code>, and formatted HTML <code>info</code>.
            </p>
          </div>
        )}

        {!loading && activeIssue && (
          <>
            <article className="mag-lead">
              <div className="mag-lead-copy">
                {(activeIssue.edition || formattedDate) && (
                  <div className="mag-lead-meta">
                    {activeIssue.edition && <span className="mag-lead-edition">{activeIssue.edition}</span>}
                    {formattedDate && <span>{formattedDate}</span>}
                  </div>
                )}
                <h2 className="mag-lead-title">{activeIssue.title}</h2>
                {activeIssue.author && (
                  <div className="mag-lead-author">
                    <i className="fa-solid fa-pen-nib" aria-hidden="true" />
                    <span>By <strong>{activeIssue.author}</strong></span>
                  </div>
                )}
                {activeIssue.description && (
                  <p className="mag-lead-desc">{activeIssue.description}</p>
                )}

                <div className="mag-share-bar" aria-label="Share this edition">
                  <div className="mag-share-actions">
                    {canNativeShare && (
                      <button
                        type="button"
                        className="mag-share-btn mag-share-btn--primary"
                        onClick={handleShare}
                      >
                        <i className="fa-solid fa-share-nodes" aria-hidden="true" />
                        Share
                      </button>
                    )}
                    <button
                      type="button"
                      className={`mag-share-btn${copied ? ' is-copied' : ''}`}
                      onClick={copyShareLink}
                    >
                      <i className={`fa-solid ${copied ? 'fa-check' : 'fa-link'}`} aria-hidden="true" />
                      {copied ? 'Link copied' : 'Copy link'}
                    </button>
                    <a
                      className="mag-share-btn mag-share-icon"
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on WhatsApp"
                      title="Share on WhatsApp"
                    >
                      <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                    </a>
                    <a
                      className="mag-share-btn mag-share-icon"
                      href={linkedinShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on LinkedIn"
                      title="Share on LinkedIn"
                    >
                      <i className="fa-brands fa-linkedin-in" aria-hidden="true" />
                    </a>
                    <a
                      className="mag-share-btn mag-share-icon"
                      href={xShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on X"
                      title="Share on X"
                    >
                      <i className="fa-brands fa-x-twitter" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {activeIssue.image_url && (
                <figure className="mag-lead-media">
                  <img src={activeIssue.image_url} alt={activeIssue.title} />
                </figure>
              )}
            </article>

            <section className="mag-article-section" aria-label="Magazine article content">
              <MagazineHtmlFrame
                key={activeIssue.id}
                html={activeIssue.info}
                title={activeIssue.title}
                wide={wideView}
                onToggleWide={() => setWideView((prev) => !prev)}
                onShare={handleShare}
                copied={copied}
              />
            </section>

            <section className="mag-archive" aria-labelledby="mag-archive-heading">
              <div className="mag-archive-head">
                <h2 id="mag-archive-heading">Previous Articles</h2>
                {previousIssues.length > 0 && (
                  <span>{previousIssues.length} {previousIssues.length === 1 ? 'edition' : 'editions'}</span>
                )}
              </div>

              {previousIssues.length === 0 ? (
                <p className="mag-archive-empty">Previous articles will appear here when new editions are published.</p>
              ) : (
                <ul className="mag-archive-grid">
                  {previousIssues.map((item) => {
                    const itemDate = formatEventDate(item.published_at || item.created_at, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    });
                    return (
                      <li key={item.id} className="mag-archive-item">
                        <button
                          type="button"
                          className="mag-archive-card"
                          onClick={() => selectIssue(item)}
                        >
                          {item.image_url && (
                            <div className="mag-archive-thumb">
                              <img src={item.image_url} alt="" loading="lazy" />
                            </div>
                          )}
                          <div className="mag-archive-body">
                            <div className="mag-archive-meta">
                              <span>{item.edition || 'EDITION'}</span>
                              {itemDate && <span>{itemDate}</span>}
                            </div>
                            <h3>{item.title}</h3>
                            {item.author && <div className="mag-archive-author">By {item.author}</div>}
                            {item.description && <p>{item.description}</p>}
                            <span className="mag-archive-cta">
                              Read article <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  );
}
