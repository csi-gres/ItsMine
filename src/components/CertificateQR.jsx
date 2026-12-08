import { useLayoutEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

function FinderMarker({ x, y, bgColor, outerColor, innerColor }) {
  return (
    <g>
      <rect x={x - 0.05} y={y - 0.05} width={7.1} height={7.1} fill={bgColor} />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={6}
        height={6}
        rx={1.85}
        ry={1.85}
        fill="none"
        stroke={outerColor}
        strokeWidth={1}
      />
      <circle cx={x + 3.5} cy={y + 3.5} r={1.55} fill={innerColor} />
    </g>
  );
}

/**
 * Certificate verification QR code with custom rounded markers and template-matched colors.
 * Uses qrcode.react to generate the standard-compliant QR module path, then replaces the
 * three 7x7 finder markers with styled vector eyes inside a single SVG for crisp PDF export.
 */
export default function CertificateQR({
  value,
  size = 100,
  level = 'M',
  marginSize = 1,
  fgColor = '#0a2463',
  bgColor = '#ffffff',
  markerOuterColor = '#0a2463',
  markerInnerColor = '#1e4fa3',
  title = 'Scan to verify this certificate',
}) {
  const sourceRef = useRef(null);
  const [qrSvg, setQrSvg] = useState(null);

  useLayoutEffect(() => {
    const svgEl = sourceRef.current;
    if (!svgEl) return;
    const viewBox = svgEl.getAttribute('viewBox') || '';
    const parts = viewBox.trim().split(/\s+/).map(Number);
    const numCells = parts[2];
    const paths = svgEl.querySelectorAll('path');
    const fgPath = paths[1]?.getAttribute('d') || '';
    if (numCells > 0 && fgPath) {
      setQrSvg({ numCells, fgPath });
    }
  }, [value, level, marginSize]);

  const n = qrSvg?.numCells || 0;
  const m = marginSize;

  return (
    <span className="ca4-qr-box">
      <span style={{ display: 'none' }} aria-hidden="true">
        <QRCodeSVG
          ref={sourceRef}
          value={value}
          size={size}
          level={level}
          marginSize={marginSize}
          bgColor={bgColor}
          fgColor={fgColor}
        />
      </span>
      {qrSvg && (
        <svg
          width="79"
          height="79"
          viewBox={`0 0 ${n} ${n}`}
          className="ca4-qr-svg"
          role="img"
          aria-label={title}
        >
          {title && <title>{title}</title>}
          <rect width={n} height={n} fill={bgColor} />
          <path d={qrSvg.fgPath} fill={fgColor} shapeRendering="crispEdges" />
          <FinderMarker x={m} y={m} bgColor={bgColor} outerColor={markerOuterColor} innerColor={markerInnerColor} />
          <FinderMarker x={n - m - 7} y={m} bgColor={bgColor} outerColor={markerOuterColor} innerColor={markerInnerColor} />
          <FinderMarker x={m} y={n - m - 7} bgColor={bgColor} outerColor={markerOuterColor} innerColor={markerInnerColor} />
        </svg>
      )}
    </span>
  );
}
