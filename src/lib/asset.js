// Resolves files in /public (images, report PDFs) so the site works from any folder or static host.
// vite.config.js sets base './', so BASE_URL is relative to the single index.html.
export const asset = (path) => (/^(https?:)?\/\//.test(path) || !path.startsWith('/') ? path : `${import.meta.env.BASE_URL}${path.slice(1)}`);

// Hash-routed page URL, e.g. pageUrl('/team/abc') -> https://host/folder/#/team/abc
export const pageUrl = (route) => `${window.location.origin}${window.location.pathname}#${route}`;
