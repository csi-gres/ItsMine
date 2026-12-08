import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const quick = [
  { icon: 'fa-award', title: 'Get a certificate', text: 'Pick your event and download your PDF.', to: '/certificates' },
  { icon: 'fa-calendar-days', title: 'Browse events', text: 'Upcoming and past CSI GRIET events.', to: '/events' },
  { icon: 'fa-file-lines', title: 'Event reports', text: 'Read summaries of what we have run.', to: '/reports' },
  { icon: 'fa-users', title: 'Meet the team', text: 'Core members, faculty and alumni.', to: '/team' },
];

const certSteps = [
  ['Pick the academic year', 'Choose the year your event took place in.'],
  ['Pick the event', 'Select the specific event from that year.'],
  ['Find your name', 'Start typing — matching names from the participant records are suggested.'],
  ['Preview, download, verify', 'Confirm your certificate, save the PDF, then scan its QR code to see the official record.'],
];

const about = [
  ['One site, many pages', 'The navigation bar and footer stay put while pages change, so moving around feels instant.'],
  ['Live data', 'Events, team members, alumni stories and certificate records come straight from the CSI GRIET database.'],
  ['Short-lived caching', 'Popular sections are cached briefly. Refresh the page any time to request the latest content.'],
  ['Shareable links', 'Every page has its own link — /events, /team, /certificates — so you can bookmark or send it.'],
];

const faqs = [
  ['The Home page looks empty or outdated', 'Refresh the page once to request the latest data. If a section stays empty, the service may be temporarily unavailable — try again in a few minutes.'],
  ['My certificate PDF won\u2019t download', 'Certificate generation needs a working internet connection and a browser that can save PDFs. Try again after a few seconds, or use your browser\u2019s print dialog and choose Save as PDF.'],
  ['I can\u2019t find my name in the certificate search', 'Check that you selected the right academic year and event. Names are matched against the official participant list, so try typing only part of your name.'],
  ['Images or photos aren\u2019t loading', 'Photos can be hosted by external services and need an internet connection. Refreshing resolves most temporary issues.'],
  ['A page shows an error', 'Refresh the page. If the problem persists, report it using the feedback links in the footer.'],
  ['The site looks broken in my browser', 'Use a current version of Chrome, Safari, Firefox or Edge, and make sure JavaScript is enabled.'],
  ['How do I verify a certificate someone sent me?', 'Scan the QR code printed on the certificate, or enter its Certificate ID in the Verification Portal on the Certificates page (/certificates). Both open the official record for that participant and event.'],
];

const sections = [
  ['certificates-help', 'fa-award', 'Certificates'],
  ['how-it-works', 'fa-diagram-project', 'How it works'],
  ['troubleshooting', 'fa-screwdriver-wrench', 'Troubleshooting'],
  ['contact-help', 'fa-headset', 'Contact'],
];

function Steps({ items }) {
  return (
    <ol className="hp-steps">
      {items.map(([title, description], index) => (
        <li key={title}>
          <span className="hp-step-num">{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{title}</h3><p>{description}</p></div>
        </li>
      ))}
    </ol>
  );
}

export default function Help() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const filteredFaqs = useMemo(
    () => (q ? faqs.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(q)) : faqs),
    [q],
  );

  return (
    <section className="hp-page">
      <div className="container">
        <header className="hp-hero" data-aos="fade-up">
          <div className="eyebrow">Help &amp; Documentation</div>
          <h1 className="hp-title">How can we help?</h1>
          <p className="hp-lede">Guides for getting your certificate, how the site works, and fixes for the most common problems.</p>
          <div className="hp-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search common problems — e.g. “PDF”, “name”, “photos”"
              aria-label="Search help articles"
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><i className="fa-solid fa-xmark" /></button>}
          </div>
        </header>

        <div className="hp-quick" data-aos="fade-up">
          {quick.map((item) => (
            <Link to={item.to} className="hp-quick-card" key={item.to}>
              <span className="hp-quick-icon"><i className={`fa-solid ${item.icon}`} /></span>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
              <i className="fa-solid fa-arrow-right hp-quick-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>

        <div className="hp-layout">
          <nav className="hp-toc" aria-label="Help topics">
            <span className="hp-toc-label">On this page</span>
            {sections.map(([id, icon, label]) => (
              <button type="button" key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><i className={`fa-solid ${icon}`} /> {label}</button>
            ))}
          </nav>

          <div className="hp-content">
            {!q && (
              <>
                <section className="hp-block" id="certificates-help" data-aos="fade-up">
                  <header>
                    <span className="hp-block-kicker">Guide</span>
                    <h2>Downloading your certificate</h2>
                    <p>Four quick steps on the <Link to="/certificates">Certificates page</Link>.</p>
                  </header>
                  <Steps items={certSteps} />
                </section>

                <section className="hp-block" id="how-it-works" data-aos="fade-up">
                  <header>
                    <span className="hp-block-kicker">Under the hood</span>
                    <h2>How the site works</h2>
                    <p>A short tour of where pages and data come from.</p>
                  </header>
                  <Steps items={about} />
                </section>
              </>
            )}

            <section className="hp-block" id="troubleshooting" data-aos="fade-up">
              <header>
                <span className="hp-block-kicker">{q ? `${filteredFaqs.length} result${filteredFaqs.length === 1 ? '' : 's'}` : 'FAQ'}</span>
                <h2>{q ? `Results for “${query.trim()}”` : 'Troubleshooting'}</h2>
                {!q && <p>Most issues clear up with a refresh. Here are the common ones.</p>}
              </header>
              {filteredFaqs.length ? (
                <div className="hp-faq">
                  {filteredFaqs.map(([question, answer]) => (
                    <details className="hp-faq-item" key={question} open={Boolean(q)}>
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
                </div>
              ) : (
                <div className="hp-noresult">
                  <i className="fa-regular fa-face-frown" />
                  <p>Nothing matched that search. Try a different word, or contact us below.</p>
                </div>
              )}
            </section>

            <section className="hp-contact" id="contact-help" data-aos="fade-up">
              <div>
                <h2>Still stuck?</h2>
                <p>Email us and we will sort it out — or use the feedback links in the footer to report a bug.</p>
              </div>
              <div className="hp-contact-actions">
                <a className="hp-btn hp-btn-light" href="mailto:csigriet2023@gmail.com"><i className="fa-solid fa-envelope" /> Email us</a>
                <Link className="hp-btn hp-btn-outline" to="/events"><i className="fa-solid fa-calendar-days" /> Browse events</Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
