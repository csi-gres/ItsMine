import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const quick = [
  { icon: 'fa-shield-halved', title: 'Event Registration Portal', text: 'Cyber Security workshop details & bulk passes.', to: '/event-portal' },
  { icon: 'fa-award', title: 'Get a certificate', text: 'Pick your event and download your PDF.', to: '/certificates' },
  { icon: 'fa-calendar-days', title: 'Browse events', text: 'Upcoming and past CSI GRIET events.', to: '/events' },
  { icon: 'fa-file-lines', title: 'Event reports', text: 'Read summaries of what we have run.', to: '/reports' },
];

const certSteps = [
  ['Pick the academic year', 'Choose the year your event took place in.'],
  ['Pick the event', 'Select the specific event from that year.'],
  ['Find your name', 'Start typing — matching names from the participant records are suggested.'],
  ['Preview, download, verify', 'Confirm your certificate, save the PDF, then scan its QR code to see the official record.'],
];

const faqs = [
  ['How does the Day 3 Mini Cyber Competition work?', 'Every participant competes individually (solo) in the Day 3 Mini Cyber Competition — even if registered using the bulk 3-pass discount pack. Top performers win prizes worth ₹3,000.'],
  ['What are the registration fees for the Cyber Security Workshop?', 'A single pass is ₹250 per person. A bulk 3-pass pack is ₹600 (save ₹150 — ₹200 per person).'],
  ['The Home page looks empty or outdated', 'Refresh the page once to request the latest data. If a section stays empty, the service may be temporarily unavailable — try again in a few minutes.'],
  ['My certificate PDF won\u2019t download', 'Certificate generation needs a working internet connection and a browser that can save PDFs. Try again after a few seconds, or use your browser\u2019s print dialog and choose Save as PDF.'],
  ['I can\u2019t find my name in the certificate search', 'Check that you selected the right academic year and event. Names are matched against the official participant list, so try typing only part of your name.'],
  ['Images or photos aren\u2019t loading', 'Photos can be hosted by external services and need an internet connection. Refreshing resolves most temporary issues.'],
  ['How do I verify a certificate someone sent me?', 'Scan the QR code printed on the certificate, or enter its Certificate ID in the Verification Portal on the Certificates page (/certificates). Both open the official record for that participant and event.'],
];

const sections = [
  ['certificates-help', 'fa-award', 'Certificates'],
  ['troubleshooting', 'fa-screwdriver-wrench', 'FAQ & Troubleshooting'],
  ['contact-help', 'fa-headset', 'Contact Support Team'],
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
        <header className="hp-hero">
          <div className="eyebrow">Help</div>
          <h1 className="hp-title">How can we help?</h1>
          <p className="hp-lede">Guides for certificates, event registration, and answers to the most common questions.</p>
          <div className="hp-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help — e.g. “PDF”, “fees”, “competition”"
              aria-label="Search help articles"
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><i className="fa-solid fa-xmark" /></button>}
          </div>
        </header>

        <div className="hp-quick">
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
              <section className="hp-block" id="certificates-help">
                <header>
                  <span className="hp-block-kicker">Guide</span>
                  <h2>Downloading your certificate</h2>
                  <p>Four quick steps on the <Link to="/certificates">Certificates page</Link>.</p>
                </header>
                <Steps items={certSteps} />
              </section>
            )}

            <section className="hp-block" id="troubleshooting">
              <header>
                <span className="hp-block-kicker">{q ? `${filteredFaqs.length} result${filteredFaqs.length === 1 ? '' : 's'}` : 'FAQ'}</span>
                <h2>{q ? `Results for “${query.trim()}”` : 'Frequently Asked Questions'}</h2>
                {!q && <p>Quick answers about events, registration, and certificates.</p>}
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
                  <p>Nothing matched that search. Try a different word, or reach out to our Support Team below.</p>
                </div>
              )}
            </section>

            <section className="hp-contact" id="contact-help">
              <div>
                <h2>Contact Support Team</h2>
                <p style={{ marginBottom: 6 }}>
                  <strong style={{ color: '#fff' }}>Umesh Chandran Yenugula</strong> · Vice President, CSI GRIET
                </p>
                <p>+91 99125 76361 · csigriet2023@gmail.com</p>
              </div>
              <div className="hp-contact-actions">
                <a className="hp-btn hp-btn-light" href="tel:+919912576361"><i className="fa-solid fa-phone" /> Call +91 99125 76361</a>
                <a className="hp-btn hp-btn-outline" href="mailto:csigriet2023@gmail.com?subject=Help%20Request%20—%20CSI%20GRIET"><i className="fa-solid fa-envelope" /> Email us</a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
