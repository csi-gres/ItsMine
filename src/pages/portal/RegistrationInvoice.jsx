import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../../lib/asset';
import './registration-invoice.css';

// Exact A4 Portrait dimensions at 96 dpi (210mm × 297mm)
const A4_P_W = 794;
const A4_P_H = 1123;

function formatInvoiceDate(isoOrDate) {
  try {
    const d = isoOrDate ? new Date(isoOrDate) : new Date();
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return new Date().toLocaleDateString('en-IN');
  }
}

function amountInWords(amount) {
  if (amount === 250) return 'Indian Rupees Two Hundred and Fifty Only';
  if (amount === 600) return 'Indian Rupees Six Hundred Only';
  return `Indian Rupees ${amount} Only`;
}

/**
 * Generates a single crisp A4 Portrait PDF from an unscaled clone of the Acknowledgement sheet.
 */
export async function downloadInvoicePdf(element, registrationCode = 'ACKNOWLEDGEMENT') {
  if (!element) throw new Error('Acknowledgement element not ready');
  const filename = `CSI-GRIET-Acknowledgement-${String(registrationCode).replace(/[^A-Za-z0-9_-]/g, '')}.pdf`;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    }),
  );

  // Place clone at (0,0) in an offscreen fixed container so viewport scroll/scale never affects capture
  const host = document.createElement('div');
  host.style.cssText = `
    position: fixed;
    left: -12000px;
    top: 0;
    width: ${A4_P_W}px;
    height: ${A4_P_H}px;
    margin: 0;
    padding: 0;
    background: #ffffff;
    overflow: hidden;
    pointer-events: none;
    z-index: -1;
  `;
  const clone = element.cloneNode(true);
  clone.style.transform = 'none';
  clone.style.width = `${A4_P_W}px`;
  clone.style.height = `${A4_P_H}px`;
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    if (window.html2canvas && window.jspdf?.jsPDF) {
      const canvas = await window.html2canvas(clone, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: '#ffffff',
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0,
        width: A4_P_W,
        height: A4_P_H,
        windowWidth: A4_P_W,
        windowHeight: A4_P_H,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
        compress: true,
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      pdf.save(filename);
      return;
    }

    if (window.html2pdf) {
      await window.html2pdf()
        .set({
          margin: 0,
          filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2.5, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(clone)
        .save();
      return;
    }

    throw new Error('PDF library unavailable');
  } finally {
    host.remove();
  }
}

export const InvoiceSheet = forwardRef(function InvoiceSheet({ receipt }, ref) {
  const {
    registrationCode = 'CSI-CYB-000000',
    passCount = 1,
    amountInr = passCount === 3 ? 600 : 250,
    paymentReference = '—',
    createdAt,
    participants = [],
  } = receipt || {};

  const primary = participants[0] || {};
  const invoiceNo = String(registrationCode).replace(/^CSI-/, 'INV-');
  const isBulk = passCount === 3;
  const subtotal = isBulk ? 750 : 250;
  const discount = isBulk ? 150 : 0;

  return (
    <div className="inv-sheet" ref={ref}>
      {/* Header Band */}
      <header className="inv-header">
        <div className="inv-brand">
          <div className="inv-logos">
            <img src={asset('/assets/images/griet-logo.png')} alt="GRIET" />
            <img src={asset('/assets/images/csi-logo.png')} alt="CSI GRIET" />
          </div>
          <div className="inv-brand-copy">
            <strong>Computer Society of India</strong>
            <span>GRIET Deemed to be University</span>
            <small>Bachupally, Hyderabad - 500090 | csigriet2023@gmail.com</small>
          </div>
        </div>

        <div className="inv-doc-meta">
          <span className="inv-doc-pill">INVOICE &amp; ACKNOWLEDGEMENT</span>
          <table className="inv-meta-table">
            <tbody>
              <tr><td>Invoice No.</td><td>{invoiceNo}</td></tr>
              <tr><td>Reg. Code</td><td>{registrationCode}</td></tr>
              <tr><td>Issued On</td><td>{formatInvoiceDate(createdAt)}</td></tr>
            </tbody>
          </table>
        </div>
      </header>

      {/* Body */}
      <div className="inv-body">
        {/* Event Strip */}
        <section className="inv-strip" aria-label="Event summary">
          <div className="inv-strip-cell">
            <span className="inv-strip-label">Event</span>
            <span className="inv-strip-val">Cyber Security Workshop</span>
          </div>
          <div className="inv-strip-cell">
            <span className="inv-strip-label">Tracks</span>
            <span className="inv-strip-val">OWASP | Pentesting | Kali</span>
          </div>
          <div className="inv-strip-cell">
            <span className="inv-strip-label">Dates</span>
            <span className="inv-strip-val">Jan 20, 21 &amp; 22</span>
          </div>
          <div className="inv-strip-cell inv-strip-cell--last">
            <span className="inv-strip-label">Status</span>
            <span className="inv-strip-val inv-status-text">PENDING VERIFICATION</span>
          </div>
        </section>

        {/* Billing + Payment Split */}
        <section className="inv-split">
          <div className="inv-panel">
            <h3>Billed To (Primary Registrant)</h3>
            <p className="inv-primary-name">{primary.name || '—'}</p>
            <table className="inv-kv-table">
              <tbody>
                <tr>
                  <td><span>Roll Number</span><strong>{primary.rollNumber || '—'}</strong></td>
                  <td><span>Year</span><strong>{primary.year ? `Year ${primary.year}` : '—'}</strong></td>
                </tr>
                <tr>
                  <td colSpan={2}><span>Email</span><strong>{primary.email || '—'}</strong></td>
                </tr>
                <tr>
                  <td colSpan={2}><span>Phone</span><strong>{primary.phone ? `+91 ${primary.phone}` : '—'}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="inv-panel">
            <h3>Payment &amp; Booking Details</h3>
            <div className="inv-ref-box">
              <span>Reference / Transaction Number</span>
              <code>{paymentReference}</code>
            </div>
            <table className="inv-kv-table">
              <tbody>
                <tr>
                  <td><span>Gateway</span><strong>GRIET MyClassBoard</strong></td>
                  <td><span>Pass Type</span><strong>{isBulk ? 'Bulk (3 Passes)' : 'Single (1 Pass)'}</strong></td>
                </tr>
                <tr>
                  <td><span>Competition</span><strong>Solo Only</strong></td>
                  <td><span>Prize Pool</span><strong>Worth ₹3,000</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Itemized Invoice Table */}
        <section className="inv-block">
          <h3>Itemized Charges</h3>
          <table className="inv-table">
            <colgroup>
              <col style={{ width: '7%' }} />
              <col style={{ width: '53%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '16%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th className="num">Qty</th>
                <th className="num">Rate (₹)</th>
                <th className="num">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="nowrap">01</td>
                <td>
                  <strong>Cyber Security Workshop Pass (Jan 20, 21 &amp; 22)</strong>
                  <small>Days 1-2: Concepts + Hands-On Labs | Day 3: Solo Mini Competition</small>
                </td>
                <td className="num nowrap">{passCount}</td>
                <td className="num nowrap">250.00</td>
                <td className="num nowrap">{subtotal.toFixed(2)}</td>
              </tr>
              {isBulk && (
                <tr className="inv-discount-row">
                  <td className="nowrap">02</td>
                  <td>
                    <strong>Bulk Booking Discount (3-Pass Bundle Offer)</strong>
                    <small>Ticket discount only - all participants compete solo on Day 3</small>
                  </td>
                  <td className="num nowrap">1</td>
                  <td className="num nowrap">-150.00</td>
                  <td className="num nowrap">-150.00</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="inv-totals-row">
            <div className="inv-words">
              <span>Amount in Words</span>
              <strong>{amountInWords(amountInr)}</strong>
            </div>
            <div className="inv-totals">
              <div><span>Subtotal</span><strong>₹{subtotal.toFixed(2)}</strong></div>
              {discount > 0 && <div><span>Bulk Discount</span><strong>-₹{discount.toFixed(2)}</strong></div>}
              <div className="inv-grand-total"><span>Total Paid</span><strong>₹{Number(amountInr).toFixed(2)}</strong></div>
            </div>
          </div>
        </section>

        {/* Registered Participants Roster */}
        <section className="inv-block">
          <h3>Registered Participant{participants.length > 1 ? 's' : ''} (Certificate Roster)</h3>
          <table className="inv-table inv-table--compact">
            <colgroup>
              <col style={{ width: '6%' }} />
              <col style={{ width: '27%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '11%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Roll Number</th>
                <th>Year</th>
                <th>Email / Phone</th>
                <th style={{ textAlign: 'center' }}>Mode</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p, i) => (
                <tr key={p.rollNumber || i}>
                  <td className="nowrap">{String(i + 1).padStart(2, '0')}</td>
                  <td><strong className="inv-wrap">{p.name}</strong></td>
                  <td className="nowrap"><code>{p.rollNumber}</code></td>
                  <td className="nowrap">Year {p.year}</td>
                  <td>
                    <small className="inv-contact-line">{p.email}</small>
                    <small className="inv-contact-line">+91 {p.phone}</small>
                  </td>
                  <td style={{ textAlign: 'center' }} className="nowrap"><span className="inv-solo-tag">SOLO</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Important Notes */}
        <section className="inv-notes">
          <h4>Important Event &amp; Verification Notes</h4>
          <ul>
            <li>This document serves as your official <strong>invoice and registration acknowledgement</strong>. Track verification status anytime at the Registration Status page using code <strong>{registrationCode}</strong>.</li>
            <li><strong>Days 1 &amp; 2 (Jan 20 &amp; 21)</strong>: OWASP, Pentesting &amp; Kali Linux concepts with hands-on labs. <strong>Day 3 (Jan 22)</strong>: Strictly <strong>solo Mini Cyber Competition</strong> with prizes worth ₹3,000 for top performers.</li>
            <li>Bring your personal laptop (with charger) and a valid college ID card for campus entry. Names listed above will be printed on official QR-verified certificates.</li>
          </ul>
        </section>
      </div>

      {/* Footer / Signatory */}
      <footer className="inv-footer">
        <div className="inv-support">
          <strong>Contact Support Team</strong>
          <span>Umesh Chandran Yenugula | +91 99125 76361</span>
          <span>Sai Hansika Rapuru | +91 90590 19959 | csigriet2023@gmail.com</span>
        </div>
        <div className="inv-sign">
          <div className="inv-sign-line" />
          <strong>Organizing Committee</strong>
          <span>CSI GRIET Student Chapter</span>
        </div>
      </footer>

      <div className="inv-bottom-bar">
        <span>Computer Society of India | GRIET Deemed to be University</span>
        <span>Official Acknowledgement | {registrationCode}</span>
      </div>
    </div>
  );
});

/**
 * Responsive preview scaler so the exact A4 Portrait Acknowledgement fits cleanly
 * on desktop and mobile screens while exporting at full high-DPI A4 resolution.
 */
export default function RegistrationInvoice({ receipt }) {
  const sheetRef = useRef(null);
  const frameRef = useRef(null);
  const [scale, setScale] = useState(() => {
    if (typeof window === 'undefined') return 0.75;
    return Math.min(1, Math.max(0.28, (window.innerWidth - 68) / A4_P_W));
  });
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useLayoutEffect(() => {
    const updateScale = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : A4_P_W;
      const frameW = frameRef.current?.clientWidth || vw - 68;
      // Never exceed the actual viewport minus horizontal padding on mobile
      const maxAllowed = Math.max(240, Math.min(frameW, vw - 48));
      setScale(Math.min(1, maxAllowed / A4_P_W));
    };
    updateScale();
    const raf = window.requestAnimationFrame(updateScale);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScale) : null;
    if (ro && frameRef.current) ro.observe(frameRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  useEffect(() => {
    setDownloadError('');
  }, [receipt?.registrationCode]);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadInvoicePdf(sheetRef.current, receipt?.registrationCode);
    } catch {
      setDownloadError('Could not generate the PDF right now. Please try again in a moment.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="inv-preview-wrap">
      {/* Crisp mobile-first summary so key details are instantly readable without zooming */}
      <div className="inv-mobile-summary">
        <div className="inv-mobile-summary-row">
          <span>Reg. Code</span>
          <strong>{receipt?.registrationCode}</strong>
        </div>
        <div className="inv-mobile-summary-row">
          <span>Pass Pack</span>
          <strong>{receipt?.passCount === 3 ? 'Bulk Pack (3 Passes)' : 'Single Pass (1 Person)'}</strong>
        </div>
        <div className="inv-mobile-summary-row">
          <span>Amount Paid</span>
          <strong>₹{receipt?.amountInr}</strong>
        </div>
        <div className="inv-mobile-summary-row">
          <span>Payment Ref</span>
          <code>{receipt?.paymentReference}</code>
        </div>
        <div className="inv-mobile-summary-row">
          <span>Status</span>
          <strong className="inv-mobile-pending">Pending Verification</strong>
        </div>
      </div>

      <div className="inv-actions-bar">
        <button type="button" className="portal-pill-cta" onClick={handleDownload} disabled={downloading}>
          {downloading ? (
            <>
              <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
              Generating PDF...
            </>
          ) : (
            <>
              <i className="fa-solid fa-file-arrow-down" aria-hidden="true" />
              Download Acknowledgement
            </>
          )}
        </button>
        <Link
          to={`/event-portal/status?code=${encodeURIComponent(receipt?.registrationCode || '')}`}
          className="portal-pill-outline portal-glass"
        >
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          Check Status
        </Link>
      </div>

      {downloadError && (
        <p className="reg-error-banner" role="alert" style={{ width: '100%' }}>
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <span>{downloadError}</span>
        </p>
      )}

      <div className="inv-preview-frame" ref={frameRef}>
        <span className="inv-preview-caption">A4 Portrait Preview</span>
        <div
          className="inv-preview-sizer"
          style={{ width: Math.round(A4_P_W * scale), height: Math.round(A4_P_H * scale) }}
        >
          <div
            className="inv-preview-stage"
            style={{ transform: `scale(${scale})`, width: A4_P_W, height: A4_P_H }}
          >
            <InvoiceSheet ref={sheetRef} receipt={receipt} />
          </div>
        </div>
      </div>
    </div>
  );
}
