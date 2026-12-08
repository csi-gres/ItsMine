# Static build (works on any host, no React/Node needed on the server)

    npm install
    npm run build

Upload the **contents of `dist/`** to any static host (cPanel/public_html, GitHub Pages, Netlify, S3, Apache, nginx, a school server…).
No rewrite rules are required: the site uses hash URLs (`/#/events`, `/#/certificates`), and works from a sub-folder too.
Report PDFs are copied to `dist/assets/reports/`. Open `dist/index.html` through any web server (not via file://).
