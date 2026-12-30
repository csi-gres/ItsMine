import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';

export default function Layout() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (location.state?.scrollTo) return;
    window.scrollTo(0, 0);
  }, [location.pathname, location.state]);

  // Scroll-reveal: any element with [data-reveal] fades/slides in once it enters the viewport.
  // A MutationObserver picks up elements that mount later (after Supabase data arrives).
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return undefined;

    const root = document.documentElement;
    root.classList.add('js-reveal');

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    // Tracked per effect run (NOT with a DOM attribute): React StrictMode runs this effect twice in dev,
    // and an attribute left by the first run made the second run skip every element, leaving them hidden.
    const watched = new WeakSet();
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
    };

    scan();
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    if (mainRef.current) mo.observe(mainRef.current, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      io.disconnect();
      root.classList.remove('js-reveal');
    };
  }, []);

  return (
    <>
      <Nav />
      <main id="app" ref={mainRef}>
        <div className="page-enter" key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
      {location.pathname !== '/help' && (
        <Link to="/help" className="help-float-btn" aria-label="Help">
          <i className="fa-solid fa-circle-question" aria-hidden="true" />
          <span>Help</span>
        </Link>
      )}
    </>
  );
}
