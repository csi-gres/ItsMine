import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sb } from '../lib/supabase';
import { extractCertificateId, getCertificateType, getPositionLabel } from '../lib/certificates';
import { formatEventDate } from '../lib/dates';
import { Skeleton } from '../components/Skeleton';
import CertificateView from '../components/CertificateView';

export default function Certificates() {
  const [certificateEvents, setCertificateEvents] = useState([]);
  const [year, setYear] = useState('');
  const [eventId, setEventId] = useState('');
  const [participants, setParticipants] = useState([]);
  const [certificateEventsLoading, setCertificateEventsLoading] = useState(true);
  const [participantsLoading, setParticipantsLoading] = useState(false);
  const [name, setName] = useState('');
  const [verified, setVerified] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [mobileTab, setMobileTab] = useState('download');

  useEffect(() => {
    let active = true;
    sb.from('certificate_events').select('id,year,event_name,date')
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        if (active) {
          setCertificateEvents(data || []);
          setCertificateEventsLoading(false);
        }
      })
      .catch((loadError) => {
        console.error('Certificate events failed to load:', loadError.message);
        if (active) {
          setError(`Certificate data could not be loaded: ${loadError.message}`);
          setCertificateEventsLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  const years = useMemo(
    () => [...new Set(certificateEvents.map((item) => String(item.year || 'Unknown')))]
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true })),
    [certificateEvents],
  );
  const eventsForYear = certificateEvents.filter((item) => String(item.year || 'Unknown') === year);
  const selectedEvent = certificateEvents.find((item) => String(item.id) === eventId);
  const matches = name.trim()
    ? participants.filter((person) => person.name.toLowerCase().includes(name.trim().toLowerCase())).slice(0, 6)
    : [];
  const isExactMatch = participants.some((person) => person.name.toLowerCase() === name.trim().toLowerCase());

  useEffect(() => {
    let active = true;
    if (!eventId) {
      setParticipants([]);
      setParticipantsLoading(false);
      return () => { active = false; };
    }
    setParticipants([]);
    setParticipantsLoading(true);
    setError('');
    sb.from('certificate_participants').select('id,name,position').eq('event_id', eventId)
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        if (active) setParticipants((data || []).filter((person) => person.name));
      })
      .catch((loadError) => {
        console.error('Certificate participants failed to load:', loadError.message);
        if (active) setError(`Participant names could not be loaded: ${loadError.message}`);
      })
      .finally(() => { if (active) setParticipantsLoading(false); });
    return () => { active = false; };
  }, [eventId]);

  const previewCertificate = async () => {
    if (!year || !eventId || !name.trim()) return;
    setBusy(true);
    setError('');
    try {
      const { data, error: queryError } = await sb.from('certificate_participants')
        .select('id,event_id,name,position').eq('event_id', eventId).ilike('name', name.trim()).maybeSingle();
      if (queryError) throw queryError;
      if (!data) {
        setError('That name was not found for this event. Check the spelling and try again.');
        return;
      }
      setVerified({
        id: data.id,
        name: data.name || name.trim(),
        position: data.position,
        type: getCertificateType(data.position),
      });
      requestAnimationFrame(() => document.getElementById('certificatePreviewSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (verificationError) {
      console.error('Certificate verification failed:', verificationError.message);
      setError(`Certificate verification failed: ${verificationError.message}`);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setYear(''); setEventId(''); setName(''); setVerified(null); setError('');
  };

  const verifyById = async (event) => {
    event.preventDefault();
    const extractedId = extractCertificateId(verifyInput);
    if (!extractedId) {
      setVerifyError('Please enter a valid Certificate ID or verification link.');
      setVerifyResult(null);
      return;
    }

    setVerifyBusy(true);
    setVerifyError('');
    setVerifyResult(null);
    try {
      const { data: participant, error: participantError } = await sb
        .from('certificate_participants')
        .select('id,event_id,name,position')
        .eq('id', extractedId)
        .maybeSingle();
      if (participantError) throw participantError;
      if (!participant) {
        setVerifyError('No certificate record matches that Certificate ID. Double-check the ID and try again.');
        return;
      }

      const { data: certEvent, error: certEventError } = await sb
        .from('certificate_events')
        .select('id,year,event_name,date')
        .eq('id', participant.event_id)
        .maybeSingle();
      if (certEventError) throw certEventError;
      if (!certEvent) throw new Error('The certificate event record could not be found.');

      setVerifyResult({
        ...participant,
        type: getCertificateType(participant.position),
        event: certEvent,
      });
      requestAnimationFrame(() => document.getElementById('certificateVerifyResult')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (lookupError) {
      console.error('Certificate verification failed:', lookupError.message);
      setVerifyError(`Certificate verification failed: ${lookupError.message}`);
    } finally {
      setVerifyBusy(false);
    }
  };

  return (
    <section className="cp-page">
      <div className="container">
        <header className="cp-head" data-aos="fade-up">
          <div className="eyebrow">Certificate Portal</div>
          <h1 className="cp-title">Download &amp; Verify Certificates</h1>
          <p className="cp-lede">
            Access your official event certificate PDF or confirm the authenticity of any issued certificate.
          </p>
        </header>

        <div className="cp-mobile-tabs" role="tablist" aria-label="Certificate portal mode">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'download'}
            className={`cp-mobile-tab${mobileTab === 'download' ? ' is-active' : ''}`}
            onClick={() => setMobileTab('download')}
          >
            Download
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'verify'}
            className={`cp-mobile-tab${mobileTab === 'verify' ? ' is-active' : ''}`}
            onClick={() => setMobileTab('verify')}
          >
            Verify
          </button>
        </div>

        <div className={`cp-portals-shell is-tab-${mobileTab}`}>
          <div className="cp-portals-grid">
            <div className="cp-card cp-download-card" data-aos="fade-up">
              <div className="cp-card-head">
                <span className="cp-card-kicker">Issue PDF</span>
                <h2>Download Certificate</h2>
                <p>Select your academic year, event, and full name to preview and save your certificate.</p>
              </div>

            <div className="cp-field">
              <div className="cp-label" id="cpYearLabel"><span>01</span> Academic year</div>
              {certificateEventsLoading ? (
                <div className="cp-chips" aria-busy="true">
                  <Skeleton h="38px" w="96px" radius="999px" /><Skeleton h="38px" w="96px" radius="999px" /><Skeleton h="38px" w="96px" radius="999px" />
                </div>
              ) : years.length === 0 ? (
                <p className="cp-empty">No certificate events are available yet.</p>
              ) : (
                <div className="cp-chips" role="group" aria-labelledby="cpYearLabel">
                  {years.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`cp-chip${year === item ? ' is-selected' : ''}`}
                      aria-pressed={year === item}
                      onClick={() => { setYear(item); setEventId(''); setName(''); setVerified(null); setError(''); }}
                    >{item}</button>
                  ))}
                </div>
              )}
            </div>

            <div className={`cp-field${year ? '' : ' is-locked'}`}>
              <div className="cp-label" id="cpEventLabel"><span>02</span> Event</div>
              {!year ? (
                <p className="cp-hint">Select an academic year to see its events.</p>
              ) : (
                <div className="cp-events" role="group" aria-labelledby="cpEventLabel">
                  {eventsForYear.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`cp-event${String(item.id) === eventId ? ' is-selected' : ''}`}
                      aria-pressed={String(item.id) === eventId}
                      onClick={() => { setEventId(String(item.id)); setName(''); setVerified(null); setError(''); }}
                    >
                      <span className="cp-event-name">{item.event_name || item.id}</span>
                      {item.date && <span className="cp-event-date">{item.date}</span>}
                      <i className="fa-solid fa-check cp-event-check" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`cp-field${eventId ? '' : ' is-locked'}`}>
              <label className="cp-label" htmlFor="certName"><span>03</span> Your full name</label>
              <div className="cp-input-wrap">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input
                  className="cp-input"
                  id="certName"
                  type="text"
                  maxLength={80}
                  placeholder={eventId ? 'Start typing your name…' : 'Choose an event first'}
                  disabled={!eventId}
                  autoComplete="off"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setVerified(null); setError(''); }}
                />
                {isExactMatch && <i className="fa-solid fa-circle-check cp-input-ok" aria-label="Name found" />}
              </div>
              {participantsLoading && (
                <div className="cp-suggest cp-suggest-loading" aria-busy="true" aria-label="Loading participant names">
                  <Skeleton h="14px" w="58%" radius="4px" /><Skeleton h="14px" w="76%" radius="4px" /><Skeleton h="14px" w="43%" radius="4px" />
                </div>
              )}
              {matches.length > 0 && !isExactMatch && (
                <div className="cp-suggest" role="listbox" aria-label="Matching names">
                  {matches.map((person) => (
                    <button type="button" role="option" aria-selected="false" key={person.id} onClick={() => { setName(person.name); setVerified(null); }}>
                      <i className="fa-regular fa-user" aria-hidden="true" /> {person.name}
                    </button>
                  ))}
                </div>
              )}
              {eventId && !participantsLoading && name.trim() && matches.length === 0 && !isExactMatch && (
                <p className="cp-hint">No match yet — try just your first or last name.</p>
              )}
            </div>

            <div className="cp-actions">
              <button type="button" className="cp-submit" disabled={!isExactMatch || busy} onClick={previewCertificate}>
                {busy ? <><span className="spinner" /> Verifying…</> : <>Preview certificate <i className="fa-solid fa-arrow-right" /></>}
              </button>
              {(year || eventId || name) && <button type="button" className="cp-reset" onClick={reset}>Start over</button>}
            </div>
            {error && <p className="cp-error" role="alert"><i className="fa-solid fa-triangle-exclamation" /> {error}</p>}
          </div>

          <form className="cp-card cp-verify-card" id="certificateVerifyPortal" onSubmit={verifyById} noValidate data-aos="fade-up">
            <div className="cp-card-head">
              <span className="cp-card-kicker">Authenticity Check</span>
              <h2>Verify Certificate</h2>
              <p>Confirm a certificate’s authenticity using its Certificate ID or verification link.</p>
            </div>

            <div className="cp-field cp-verify-field">
              <label className="cp-label" htmlFor="verifyCertId"><span>ID</span> Certificate ID or Verification Link</label>
              <div className="cp-input-wrap">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
                <input
                  className="cp-input"
                  id="verifyCertId"
                  type="text"
                  maxLength={220}
                  placeholder="Enter Certificate ID or verification link"
                  autoComplete="off"
                  value={verifyInput}
                  onChange={(e) => { setVerifyInput(e.target.value); setVerifyError(''); }}
                />
                {verifyInput && (
                  <button
                    type="button"
                    className="cp-input-clear"
                    aria-label="Clear Certificate ID"
                    onClick={() => { setVerifyInput(''); setVerifyError(''); setVerifyResult(null); }}
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="cp-hint">Locate the Certificate ID in the bottom-left corner of the certificate, or paste its verification link.</p>
            </div>

            <div className="cp-actions">
              <button type="submit" className="cp-submit" disabled={!verifyInput.trim() || verifyBusy}>
                {verifyBusy ? <><span className="spinner" /> Verifying…</> : <>Verify certificate <i className="fa-solid fa-arrow-right" /></>}
              </button>
              {(verifyInput || verifyResult) && (
                <button
                  type="button"
                  className="cp-reset"
                  onClick={() => { setVerifyInput(''); setVerifyError(''); setVerifyResult(null); }}
                >Clear</button>
              )}
            </div>
            {verifyError && <p className="cp-error" role="alert"><i className="fa-solid fa-triangle-exclamation" /> {verifyError}</p>}
          </form>
        </div>

        <div className={`cp-preview${verified ? ' is-open' : ''}`} id="certificatePreviewSection">
          {verified && (
            <>
              <div className="cp-preview-head">
                <div>
                  <div className="eyebrow">{verified.type}</div>
                  <h2>{verified.name}</h2>
                </div>
                <span className="cp-badge"><i className="fa-solid fa-shield-halved" /> Verified record</span>
              </div>
              <CertificateView
                key={verified.id}
                id={verified.id}
                name={verified.name}
                type={verified.type}
                position={verified.position}
                eventName={selectedEvent?.event_name}
                year={year}
              />
            </>
          )}
        </div>

        {verifyResult && (
          <div className="cp-verify-result" id="certificateVerifyResult">
            <div className="cp-verify-result-head">
              <div>
                <span className="certificate-verify-status"><i className="fa-solid fa-circle-check" /> Official record verified</span>
                <h3>{verifyResult.name}</h3>
                <p>{verifyResult.type}</p>
              </div>
              <Link className="cp-verify-permalink" to={`/certificates/verify/${encodeURIComponent(verifyResult.id)}`}>
                Open verification page <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
              </Link>
            </div>

            <dl className="cp-verify-meta">
              <div><dt>Issued for</dt><dd>{verifyResult.event.event_name}</dd></div>
              <div><dt>Recognition</dt><dd>{getPositionLabel(verifyResult.position)}</dd></div>
              <div><dt>Date / Year</dt><dd>{formatEventDate(verifyResult.event.date) || verifyResult.event.year || '—'}</dd></div>
              <div><dt>Certificate ID</dt><dd><code>{verifyResult.id}</code></dd></div>
            </dl>

            <CertificateView
              key={`verify-${verifyResult.id}`}
              id={verifyResult.id}
              name={verifyResult.name}
              type={verifyResult.type}
              position={verifyResult.position}
              eventName={verifyResult.event.event_name}
              year={verifyResult.event.year}
            />
          </div>
        )}
        </div>

        <section className="cp-guidelines" aria-labelledby="cpGuidelinesHeading">
          <div className="cp-guidelines-head">
            <div className="eyebrow">Guidelines</div>
            <h2 id="cpGuidelinesHeading">How to download &amp; verify certificates</h2>
          </div>

          <div className="cp-guidelines-grid">
            <div className="cp-guide-col">
              <h3>Downloading your certificate</h3>
              <ul className="cp-guide-list">
                <li><span>01</span><span><strong>Academic year</strong> — Select the academic year when the event took place.</span></li>
                <li><span>02</span><span><strong>Event</strong> — Pick the event you attended or placed in.</span></li>
                <li><span>03</span><span><strong>Your name</strong> — Search the participant list and select your exact name.</span></li>
                <li><span>04</span><span><strong>Preview &amp; download</strong> — Preview the certificate and save your PDF copy with its embedded QR code and Certificate ID.</span></li>
              </ul>
            </div>

            <div className="cp-guide-col">
              <h3>Verifying a certificate</h3>
              <ul className="cp-guide-list">
                <li><span>01</span><span><strong>Locate Certificate ID</strong> — Scan the QR code on any CSI GRIET certificate, or copy the Certificate ID printed in the bottom-left corner.</span></li>
                <li><span>02</span><span><strong>Instant lookup</strong> — Enter the Certificate ID or verification link in the Verify Certificate panel to validate the credential.</span></li>
                <li><span>03</span><span><strong>Confirm record</strong> — Review the recipient name, event title, recognition tier, and official record preview.</span></li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
