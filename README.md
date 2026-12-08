# CSI GRIET React Site

React recreation of the CSI GRIET reference site, built with Vite and React
Router. The pages use the original site's CSS, design tokens, logos, and report
asset from the supplied reference archive.

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Structure

- `src/pages/` contains the home, about, events, team, alumni, certificate, and
  help pages, including event-detail routes.
- `src/components/` contains shared navigation, footer, and cookie consent.
- `supabase/site_announcements.sql` creates the read-only public announcement
  table and seeds the default top-bar message. Run it in the Supabase SQL
  Editor, then manage active announcement rows in the Supabase dashboard.
- `src/styles/` contains the source CSS files and small React-specific
  adjustments.
- `src/lib/teamRoles.js` holds the roles & responsibilities from the CSI GRIET
  appointment letters (LOAs): each department's duties plus the appointee list.
  `/team/:id` shows these in place of generic text. To add a person, add
  `['Full Name', 'department-key']` to `APPOINTEES`.
- `public/assets/reports/` holds the report PDFs; they are listed in
  `bundledReports` in `src/pages/Reports.jsx` (rows in the `event_reports` table
  are merged in and the list is sorted newest-first).
- `public/assets/` contains the CSI/GRIET logos and annual report.

The Supabase client is configured in `src/lib/supabase.js`. Data-backed pages
load events, team/alumni profiles, and certificate records from the existing
CSI GRIET Supabase project. Certificate downloads use the PDF helper when
available, with the browser print dialog as a Save-as-PDF fallback.

Vite outputs the production site to `dist/`. Deployments that use clean URLs
must configure their host to serve `index.html` for client-side routes.
