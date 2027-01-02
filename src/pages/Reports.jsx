import { useEffect, useMemo, useState } from 'react';
import { asset } from '../lib/asset';
import { sb, cache } from '../lib/supabase';
import { formatEventDate } from '../lib/dates';
import { Skeleton } from '../components/Skeleton';

const CACHE_KEY = 'event_reports_v2'; // v2: more bundled reports + date sorting

// Always available, even before anything is added to the `event_reports` table.
// Files live in /public/assets/reports/. Rows added to the `event_reports` table are merged in (same pdf_url = no duplicate).
const bundledReports = [
  {
    id: 'code-clash-2026',
    title: 'Code Clash — Event Report',
    event_name: 'Code Clash · Gamified tech event',
    year: '2026-27',
    event_date: '2026-09-11',
    summary: 'Three-round gamified technical event — Technopoly, Tug of War and Code Market — with 144 participants.',
    pdf_url: '/assets/reports/code-clash-2026-report.pdf',
  },
  {
    id: 'resonance-2026-summary',
    title: 'Resonance 2026 — Summary Report',
    event_name: 'Resonance 2026 · UNNATI & Mock CID',
    year: '2025-26',
    event_date: '2026-03-13',
    summary: 'Overview of Resonance 2026 (12–13 March 2026), the CSI technical fest featuring the UNNATI hackathon and Mock CID.',
    pdf_url: '/assets/reports/resonance-2026-summary-report.pdf',
  },
  {
    id: 'unnati-2026',
    title: 'UNNATI — Hackathon Report',
    event_name: 'Resonance 2026 · UNNATI',
    year: '2025-26',
    event_date: '2026-03-12',
    summary: '15-hour flagship hackathon across AgriTech, Health, FinTech and Open Innovation — 305 participants, ₹80,000 prize pool.',
    pdf_url: '/assets/reports/unnati-2026-report.pdf',
  },
  {
    id: 'mock-cid-2026',
    title: 'Mock CID — Event Report',
    event_name: 'Resonance 2026 · Mock CID',
    year: '2025-26',
    event_date: '2026-03-12',
    summary: 'Interactive investigative challenge built around a missing pen-drive case, played in teams of 2–4 (60 participants).',
    pdf_url: '/assets/reports/mock-cid-2026-report.pdf',
  },
  {
    id: 'cybersecurity-webinar-2026',
    title: 'Cybersecurity Awareness Webinar — Report',
    event_name: 'Webinar · Dr. Vidyadhari Singh',
    year: '2025-26',
    event_date: '2026-02-07',
    summary: 'Online session on phishing, malware, ransomware, social engineering and safe digital practices.',
    pdf_url: '/assets/reports/cybersecurity-awareness-webinar-report.pdf',
  },
  {
    id: 'ideaquest-2-0',
    title: 'IdeaQuest 2.0 — Event Report',
    event_name: 'Ideathon with AIESEC Hyderabad',
    year: '2025-26',
    event_date: '2025-10-10',
    summary: 'Ideathon and preliminary round for the Youth Speak Hackathon at IITH — 238 participants.',
    pdf_url: '/assets/reports/ideaquest-2-0-report.pdf',
  },
  {
    id: 'genai-llm-seminar-2025',
    title: 'Generative AI & LLM — Seminar Report',
    event_name: 'Seminar · Dr. Shiwani Gupta',
    year: '2025-26',
    event_date: '2025-09-23',
    summary: 'Session on the evolution of Generative AI, how large language models work, and their limits and risks.',
    pdf_url: '/assets/reports/generative-ai-llm-seminar-report.pdf',
  },
  {
    id: 'sequence-saga-2025',
    title: 'Sequence Saga 2025 — Event Report',
    event_name: 'FunTech board-game event',
    year: '2025-26',
    event_date: '2025-08-22',
    summary: 'Team-based board-game arena mixing riddles, image decoding and technical questions under a 45–60 second clock (148 participants).',
    pdf_url: '/assets/reports/sequence-saga-2025-report.pdf',
  },
  {
    id: 'resonance-25-techfest-summary',
    title: 'Techfest Resonance 25 — Summary Report',
    event_name: 'Ideathon 3.0, Code & Ladder, CodeRace, Mock CID, IdeaQuest',
    year: '2024-25',
    summary: 'Compiled reports of every Resonance 25 techfest event (169 pages — large file, may take a moment to open).',
    pdf_url: '/assets/reports/resonance-25-techfest-summary-report.pdf',
  },
  {
    id: 'annual-2024',
    title: 'Annual Report 2024',
    event_name: 'CSI GRIET — Annual Report',
    year: '2023-24',
    summary: 'A year of events, workshops and milestones at the CSI GRIET student chapter.',
    pdf_url: '/assets/reports/Report26.pdf',
  },
];

const dateValue = (report) => (report.event_date ? Date.parse(report.event_date) || 0 : 0);

// Database rows + bundled reports, newest event first (reports without a date keep their listed order at the end).
function mergeReports(rows) {
  const seen = new Set(rows.map((row) => row.pdf_url));
  const all = [...rows, ...bundledReports.filter((report) => !seen.has(report.pdf_url))];
  return all
    .map((report, index) => ({ report, index }))
    .sort((a, b) => dateValue(b.report) - dateValue(a.report) || a.index - b.index)
    .map(({ report }) => report);
}

function ReportSkeleton() {
  return (
    <li className="rp-item" aria-hidden="true">
      <div className="rp-card">
        <Skeleton h="12px" w="30%" radius="0" />
        <Skeleton h="22px" w="76%" radius="0" style={{ marginTop: 14 }} />
        <Skeleton h="12px" w="90%" radius="0" style={{ marginTop: 14 }} />
        <Skeleton h="40px" w="100%" radius="0" style={{ marginTop: 22 }} />
      </div>
    </li>
  );
}

export default function Reports() {
  const [reports, setReports] = useState(cache.get(CACHE_KEY) || null);
  const [loading, setLoading] = useState(!cache.get(CACHE_KEY));
  const [year, setYear] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    if (cache.get(CACHE_KEY)) return () => { active = false; };
    sb.from('event_reports').select('*').order('event_date', { ascending: false, nullsFirst: false })
      .then(({ data, error }) => {
        if (error) throw error;
        const rows = mergeReports(data || []);
        cache.set(CACHE_KEY, rows);
        if (active) { setReports(rows); setLoading(false); }
      })
      .catch((loadError) => {
        // table not created yet / offline: still show the bundled report rather than an error wall
        console.error('Event reports failed to load:', loadError.message);
        if (active) { setReports(mergeReports([])); setLoading(false); }
      });
    return () => { active = false; };
  }, []);

  const years = useMemo(() => [...new Set((reports || []).map((report) => report.year).filter(Boolean))].sort().reverse(), [reports]);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (reports || []).filter((report) => {
      if (year !== 'All' && report.year !== year) return false;
      if (!needle) return true;
      return [report.title, report.event_name, report.summary].some((text) => String(text || '').toLowerCase().includes(needle));
    });
  }, [reports, year, query]);

  return (
    <section className="ev-page rp-page">
      <div className="container">
        <header className="ev-head">
          <h1>Event reports, in black and white.</h1>
          <p>Read or download the official PDF report of our events, workshops and the annual review.</p>
        </header>

        <div className="ev-bar rp-bar">
          {loading ? (
            <div className="ev-tabs-sk" aria-hidden="true"><Skeleton h="14px" w="46px" radius="0" /><Skeleton h="14px" w="70px" radius="0" /></div>
          ) : (
            <div className="ev-tabs" role="group" aria-label="Filter reports by academic year">
              {['All', ...years].map((item) => (
                <button type="button" key={item} className={`ev-tab${year === item ? ' is-active' : ''}`} aria-pressed={year === item} onClick={() => setYear(item)}>{item}</button>
              ))}
            </div>
          )}
          <label className="rp-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input type="search" maxLength={80} placeholder="Search reports" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search reports" />
          </label>
        </div>

        {loading && <ul className="rp-grid" aria-busy="true" aria-label="Loading reports">{Array.from({ length: 3 }, (_, index) => <ReportSkeleton key={index} />)}</ul>}
        {!loading && visible.length === 0 && <div className="empty-state"><h3>No reports found.</h3><p>Try a different year or search.</p></div>}
        {!loading && visible.length > 0 && (
          <ul className="rp-grid">
            {visible.map((report) => {
              const date = report.event_date ? formatEventDate(report.event_date, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
              return (
                <li className="rp-item" key={report.id || report.pdf_url} data-reveal>
                  <article className="rp-card">
                    <div className="rp-meta"><i className="fa-regular fa-file-pdf" aria-hidden="true" /> {[report.year, date].filter(Boolean).join('  /  ') || 'PDF report'}</div>
                    <h2>{report.title}</h2>
                    {report.event_name && <div className="rp-event">{report.event_name}</div>}
                    {report.summary && <p>{report.summary}</p>}
                    <div className="rp-actions">
                      <a className="btn-primary" href={asset(report.pdf_url)} target="_blank" rel="noopener noreferrer"><i className="fa-solid fa-eye" aria-hidden="true" /> View PDF</a>
                      <a className="btn-ghost" href={asset(report.pdf_url)} download><i className="fa-solid fa-download" aria-hidden="true" /> Download</a>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
