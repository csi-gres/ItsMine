import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { sb } from '../lib/supabase';
import { formatEventDate } from '../lib/dates';
import { getCertificateType, getPositionLabel } from '../lib/certificates';
import { Skeleton, SkeletonText } from '../components/Skeleton';
import CertificateView from '../components/CertificateView';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function CertificateVerification() {
  const { participantId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [eventDetails, setEventDetails] = useState(null);
  const [participantCount, setParticipantCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setCertificate(null);
    setEventDetails(null);
    setParticipantCount(null);
    setError('');

    if (!uuidPattern.test(participantId || '')) {
      setError('This verification link is invalid.');
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    async function loadCertificate() {
      try {
        const { data: participant, error: participantError } = await sb
          .from('certificate_participants')
          .select('id,event_id,name,position')
          .eq('id', participantId)
          .maybeSingle();
        if (participantError) throw participantError;
        if (!participant) {
          if (active) setError('No certificate matches this verification ID.');
          return;
        }

        const { data: event, error: certificateEventError } = await sb
          .from('certificate_events')
          .select('id,year,event_name,date')
          .eq('id', participant.event_id)
          .maybeSingle();
        if (certificateEventError) throw certificateEventError;
        if (!event) throw new Error('The certificate event record could not be found.');

        const [countResult, relatedEventResult] = await Promise.all([
          sb.from('certificate_participants')
            .select('id', { count: 'exact', head: true })
            .eq('event_id', event.id),
          sb.from('events')
            .select('id,slug,title,description,date,participants,teams')
            .ilike('title', event.event_name)
            .limit(1)
            .maybeSingle(),
        ]);
        if (countResult.error) throw countResult.error;
        if (relatedEventResult.error) throw relatedEventResult.error;

        if (active) {
          setCertificate({
            ...participant,
            type: getCertificateType(participant.position),
            event,
          });
          setEventDetails(relatedEventResult.data);
          setParticipantCount(countResult.count ?? 0);
        }
      } catch (verificationError) {
        console.error('Certificate verification lookup failed:', verificationError.message);
        if (active) setError(`Certificate verification failed: ${verificationError.message}`);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCertificate();
    return () => { active = false; };
  }, [participantId]);

  return (
    <section className="certificate-verify-page">
      <div className="container">
        <Link className="certificate-verify-back" to="/certificates">
          <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Certificate Portal
        </Link>

        {loading && (
          <div className="certificate-verify-loading" role="status" aria-label="Verifying certificate" aria-busy="true">
            <Skeleton h="20px" w="180px" radius="6px" style={{ marginBottom: 20 }} />
            <Skeleton h="48px" w="min(560px, 85%)" radius="8px" style={{ marginBottom: 18 }} />
            <SkeletonText lines={4} lastWidth="64%" />
          </div>
        )}

        {!loading && error && (
          <div className="certificate-verify-error" role="alert">
            <span className="certificate-verify-status is-invalid"><i className="fa-solid fa-circle-exclamation" /> Verification unavailable</span>
            <h1>Certificate not verified</h1>
            <p>{error}</p>
            <Link className="btn-primary" to="/certificates">Return to the certificate portal</Link>
          </div>
        )}

        {!loading && certificate && (
          <div className="certificate-verify-content">
            <header className="certificate-verify-header">
              <span className="certificate-verify-status"><i className="fa-solid fa-circle-check" /> Official record found</span>
              <h1>Certificate verified</h1>
              <p>This certificate record is registered with CSI GRIET.</p>
            </header>

            <section className="certificate-verify-sheet" aria-label="Certificate">
              <div className="certificate-verify-label">Certificate</div>
              <CertificateView
                id={certificate.id}
                name={certificate.name}
                type={certificate.type}
                position={certificate.position}
                eventName={certificate.event.event_name}
                year={certificate.event.year}
              />
            </section>

            <div className="certificate-verify-grid">
              <article className="certificate-verify-card">
                <div className="certificate-verify-label">Recipient</div>
                <h2>{certificate.name}</h2>
                <p className="certificate-verify-type">{certificate.type}</p>
                <dl className="certificate-verify-details">
                  <div><dt>Issued for</dt><dd>{certificate.event.event_name}</dd></div>
                  <div><dt>Recognition</dt><dd>{getPositionLabel(certificate.position)}</dd></div>
                  <div><dt>Event date</dt><dd>{formatEventDate(certificate.event.date) || certificate.event.year || '—'}</dd></div>
                  <div><dt>Academic year</dt><dd>{certificate.event.year || '—'}</dd></div>
                  <div><dt>Certificate ID</dt><dd><code>{certificate.id}</code></dd></div>
                </dl>
              </article>

              <section className="certificate-verify-event" aria-labelledby="certificate-event-heading">
                <div className="certificate-verify-label">Event information</div>
                <h2 id="certificate-event-heading">{eventDetails?.title || certificate.event.event_name}</h2>
                <p>{eventDetails?.description || 'This certificate is linked to the event shown above in the CSI GRIET certificate registry.'}</p>
                <div className="certificate-verify-metrics">
                  <div><strong>{eventDetails?.participants ?? participantCount}</strong><span>Event participants</span></div>
                  <div><strong>{participantCount}</strong><span>Certificates in registry</span></div>
                  {eventDetails?.teams != null && <div><strong>{eventDetails.teams}</strong><span>Teams</span></div>}
                </div>
                <Link
                  className="certificate-event-link"
                  to={eventDetails ? `/events/${eventDetails.slug || eventDetails.id}` : '/events'}
                >
                  {eventDetails ? 'View event details' : 'Browse CSI GRIET events'}
                  <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </Link>
              </section>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
