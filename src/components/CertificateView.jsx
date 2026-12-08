import { asset, pageUrl } from '../lib/asset';
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { downloadCertificatePdf, getCertificateTemplate } from '../lib/certificates';
import CertificateQR from './CertificateQR';
import {
  AWARD_TEMPLATE_CONFIG,
  AwardDivider,
  AwardSeal,
  CoordinatorSignature,
  CornerOrnament,
  NameFlourish,
} from './CertificateAwards';

// A4 landscape at 96 dpi (297mm x 210mm)
const A4_W = 1122.52;
const A4_H = 793.7;

function SignatureBlock({ award = false }) {
  return (
    <div className={award ? 'ca4-sig-block ca4-sig-block--award' : 'ca4-sig-block'}>
      <div className="ca4-sig-mark">
        <CoordinatorSignature />
      </div>
      <div className={award ? 'ca4-sig-line' : 'ca4-sig-line ca4-sig-line--plain'} aria-hidden="true" />
      <strong className="ca4-sig-name">Poornima Ediga</strong>
      <div className="ca4-sig-role">Faculty Coordinator</div>
      <div className="ca4-sig-role">CSI GRIET</div>
    </div>
  );
}

/**
 * The certificate itself, laid out at real A4 landscape size.
 * This ONE component is used for the on-screen preview, the verification page and the PDF,
 * so what people preview is exactly what they download.
 */
export const CertificateSheet = forwardRef(function CertificateSheet(
  { name, type, position, eventName, year, id, verificationUrl },
  ref,
) {
  const template = getCertificateTemplate(position);
  const award = AWARD_TEMPLATE_CONFIG[template];

  if (!award) {
    return (
      <div className="cert-sheet" ref={ref}>
        <div className="cert-sheet-frame">
          <div className="ca4-header">
            <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" className="ca4-logo" />
            <div className="ca4-title-block">
              <div className="ca4-org">Computer Society of India</div>
              <div className="ca4-inst">Gokaraju Rangaraju Institute of Engineering and Technology</div>
            </div>
            <img src={asset('/assets/images/csi-logo.png')} alt="CSI" className="ca4-logo" />
          </div>
          <div className="ca4-divider" />

          <div className="ca4-body">
            <div className="ca4-body-copy">
              <div className="ca4-cert-title">{String(type || '').toUpperCase()}</div>
              <p className="ca4-presented">This Certificate is Proudly Presented To:</p>
              <div className="ca4-name">{name}</div>
              <p className="ca4-for-text">for successful participation in the event</p>
              <div className="ca4-event">{eventName}</div>
              <p className="ca4-year-text">conducted in academic year <strong>{year || '—'}</strong> by CSI SB - GRIET.</p>
              <p className="ca4-skills-text">The participant demonstrated <strong>technical skills, enthusiasm and a strong learning attitude</strong> throughout the event.</p>
            </div>
          </div>

          <div className="ca4-footer">
            <div className="ca4-verification" aria-label="Certificate verification">
              <CertificateQR
                value={verificationUrl}
                size={100}
                level="M"
                fgColor="#0a2463"
                bgColor="#ffffff"
                markerOuterColor="#0a2463"
                markerInnerColor="#1e4fa3"
                title="Scan to verify this certificate"
              />
              <div className="ca4-verification-copy">
                <strong>Scan to verify</strong>
                <span>Certificate ID</span>
                <code>{id}</code>
              </div>
            </div>
            <SignatureBlock />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`cert-sheet cert-sheet--award cert-sheet--${template}`} ref={ref}>
      <img
        src={asset('/assets/images/cert-laurel-gold.webp')}
        alt=""
        className="ca4-bg-watermark"
        aria-hidden="true"
      />
      <div className="cert-sheet-frame cert-sheet-frame--award">
        <CornerOrnament position="tl" />
        <CornerOrnament position="tr" />
        <CornerOrnament position="bl" />
        <CornerOrnament position="br" />

        <div className="ca4-header">
          <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" className="ca4-logo" />
          <div className="ca4-title-block">
            <div className="ca4-org">Computer Society of India</div>
            <div className="ca4-inst">Gokaraju Rangaraju Institute of Engineering and Technology</div>
          </div>
          <img src={asset('/assets/images/csi-logo.png')} alt="CSI" className="ca4-logo" />
        </div>

        <AwardDivider primary={award.primary} accent={award.accent} />

        <div className="ca4-body">
          <div className="ca4-body-copy ca4-body-copy--award">
            <div className="ca4-cert-title ca4-cert-title--award">{award.title}</div>
            <p className="ca4-presented">{award.presented}</p>
            <div className="ca4-name ca4-name--award">{name}</div>
            <NameFlourish primary={award.primary} accent={award.accent} />
            <p className="ca4-for-text">{award.forText}</p>
            <div className="ca4-event ca4-event--award">{eventName}</div>
            <p className="ca4-year-text">conducted in academic year <strong>{year || '—'}</strong> by CSI SB - GRIET.</p>
            <p className="ca4-skills-text ca4-skills-text--award">{award.skills}</p>
          </div>
        </div>

        <div className="ca4-footer ca4-footer--award">
          <div className="ca4-verification" aria-label="Certificate verification">
            <CertificateQR
              value={verificationUrl}
              size={100}
              level="M"
              fgColor="#5b1224"
              bgColor="#fffdf9"
              markerOuterColor="#5b1224"
              markerInnerColor="#9e6d12"
              title="Scan to verify this certificate"
            />
            <div className="ca4-verification-copy">
              <strong>Scan to verify</strong>
              <span>Certificate ID</span>
              <code>{id}</code>
            </div>
          </div>

          <AwardSeal template={template} rankLabel={award.sealRank} subLabel={award.sealSub} />

          <SignatureBlock award />
        </div>
      </div>
    </div>
  );
});

/** Scales its (A4-sized) child down to fit the available width. */
function CertificateScaler({ children }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const update = () => setScale(Math.min(1, box.clientWidth / A4_W));
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="cert-scaler" ref={boxRef} style={{ height: A4_H * scale }}>
      <div className="cert-scaler-stage" style={{ width: A4_W, height: A4_H, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** Certificate preview + "Download PDF" button. Used on the portal and on the verification page. */
export default function CertificateView({ id, name, type, position, eventName, year }) {
  const pdfRef = useRef(null);
  const paperRef = useRef(null);
  const downloadedTimerRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState('');
  const verificationUrl = `${pageUrl(`/certificates/verify/${encodeURIComponent(id)}`)}`;
  const sheetProps = { id, name, type, position, eventName, year, verificationUrl };

  useEffect(() => () => {
    if (downloadedTimerRef.current) window.clearTimeout(downloadedTimerRef.current);
  }, []);

  const handlePointerMove = (event) => {
    const el = paperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 4.5).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 4.5).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = paperRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const download = async () => {
    if (downloadedTimerRef.current) window.clearTimeout(downloadedTimerRef.current);
    setBusy(true);
    setDownloaded(false);
    setError('');
    try {
      await downloadCertificatePdf(pdfRef.current, name);
      setDownloaded(true);
      downloadedTimerRef.current = window.setTimeout(() => setDownloaded(false), 2400);
    } catch (downloadError) {
      console.error('Certificate PDF generation failed:', downloadError.message);
      setError(`The PDF could not be generated: ${downloadError.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cert-view">
      <div className="cert-view-stage">
        <div
          ref={paperRef}
          className={`cert-view-paper${busy ? ' is-downloading' : ''}${downloaded ? ' is-downloaded' : ''}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <CertificateScaler>
            <CertificateSheet {...sheetProps} />
          </CertificateScaler>
        </div>
      </div>

      <button
        type="button"
        className={`cert-download-btn${busy ? ' is-downloading' : ''}${downloaded ? ' is-downloaded' : ''}`}
        disabled={busy}
        onClick={download}
      >
        <i
          className={`fa-solid ${busy ? 'fa-spinner fa-spin' : downloaded ? 'fa-circle-check' : 'fa-download'}`}
          aria-hidden="true"
        />
        {busy ? 'Preparing PDF…' : downloaded ? 'Certificate Downloaded' : 'Download Certificate PDF'}
      </button>
      {error && <p className="cert-error" role="alert">{error}</p>}
      <p className="cert-note"><i className="fa-solid fa-circle-info" /> These certificates are for <strong>verification purpose only</strong>. Original digital certificates are issued by the Organizer and are duly signed by authorized members.</p>

      {/* Full-size, off-screen copy that the PDF is generated from */}
      <div id="certA4Wrapper" aria-hidden="true">
        <CertificateSheet ref={pdfRef} {...sheetProps} />
      </div>
    </div>
  );
}
