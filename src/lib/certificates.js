const UUID_SEARCH_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;

/** Extracts a valid certificate UUID from either a raw ID or a pasted verification URL. */
export function extractCertificateId(value) {
  const match = String(value || '').trim().match(UUID_SEARCH_PATTERN);
  return match ? match[0] : '';
}

const POSITION_ALIASES = {
  first: new Set(['first', '1', '1st', 'first place', '1st place', 'winner', 'gold']),
  second: new Set(['second', '2', '2nd', 'second place', '2nd place', 'runner', 'runner up', 'runner-up', 'silver']),
  third: new Set(['third', '3', '3rd', 'third place', '3rd place', 'bronze']),
  appreciation: new Set([
    'appreciation',
    'certificate of appreciation',
    'special appreciation',
    'honorable mention',
    'special mention',
    'commendation',
  ]),
};

/** Maps a participant position string to one of: first | second | third | appreciation | participation */
export function getCertificateTemplate(position) {
  const normalized = String(position || '').trim().toLowerCase();
  if (!normalized) return 'participation';
  if (POSITION_ALIASES.first.has(normalized)) return 'first';
  if (POSITION_ALIASES.second.has(normalized)) return 'second';
  if (POSITION_ALIASES.third.has(normalized)) return 'third';
  if (POSITION_ALIASES.appreciation.has(normalized) || normalized.includes('appreciat')) {
    return 'appreciation';
  }
  return 'participation';
}

export function getCertificateType(position) {
  switch (getCertificateTemplate(position)) {
    case 'first':
      return 'Certificate of Achievement — First Place';
    case 'second':
      return 'Certificate of Achievement — Second Place';
    case 'third':
      return 'Certificate of Achievement — Third Place';
    case 'appreciation':
      return 'Certificate of Appreciation';
    default:
      return 'Certificate of Participation';
  }
}

export function getPositionLabel(position) {
  switch (getCertificateTemplate(position)) {
    case 'first':
      return 'First Place';
    case 'second':
      return 'Second Place';
    case 'third':
      return 'Third Place';
    case 'appreciation':
      return 'Appreciation';
    default:
      return 'Participant';
  }
}

/** Renders the full-size A4 certificate element to a PDF (falls back to the browser print dialog). */
export async function downloadCertificatePdf(element, recipientName) {
  if (!element) throw new Error('The certificate is not ready yet.');
  // Make sure the script face is actually loaded before the page is rasterised,
  // otherwise html2canvas measures the name with a fallback font and the layout shifts.
  if (document.fonts?.load) {
    await Promise.all([
      document.fonts.load('30pt "Imperial Script"', recipientName || 'A'),
      document.fonts.load('22pt "Imperial Script"'),
    ]).catch(() => {});
  }
  if (document.fonts?.ready) await document.fonts.ready;
  if (typeof window.html2pdf === 'function') {
    await window.html2pdf().set({
      margin: 0,
      filename: `CSI-GRIET-Certificate-${String(recipientName || 'Participant').trim().replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { scale: 3, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
    }).from(element).save();
  } else {
    window.print();
  }
}
