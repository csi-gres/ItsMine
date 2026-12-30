import { useEffect, useRef } from 'react';

const GLYPHS = ['0', '1', '0x', 'AF', '::', 'FF', '[]', '//'];

/**
 * Minimal, transparent monochrome cyber background animation:
 * slow drifting network nodes connected by hairline links, subtle pulse packets,
 * and sparse faint hex/binary glyphs. Respects prefers-reduced-motion.
 */
export default function CyberBgCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let width = 0;
    let height = 0;
    let nodes = [];
    let glyphs = [];

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nodeCount = width < 700 ? 22 : 42;
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.4 + 0.9,
        pulse: Math.random() * Math.PI * 2,
      }));

      const glyphCount = width < 700 ? 12 : 24;
      glyphs = Array.from({ length: glyphCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: Math.random() * 0.25 + 0.12,
        text: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        alpha: Math.random() * 0.1 + 0.05,
        size: Math.floor(Math.random() * 3) + 10,
      }));
    };

    let t = 0;
    const draw = () => {
      t += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Subtle falling hex/binary glyphs
      ctx.textBaseline = 'middle';
      for (const g of glyphs) {
        g.y += g.vy;
        if (g.y > height + 20) {
          g.y = -20;
          g.x = Math.random() * width;
          g.text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        ctx.font = `500 ${g.size}px 'Geist', ui-monospace, SFMono-Regular, monospace`;
        ctx.fillStyle = `rgba(255, 255, 255, ${g.alpha.toFixed(3)})`;
        ctx.fillText(g.text, g.x, g.y);
      }

      // Network links between nearby nodes
      const maxDist = width < 700 ? 115 : 155;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -10) a.x = width + 10;
        if (a.x > width + 10) a.x = -10;
        if (a.y < -10) a.y = height + 10;
        if (a.y > height + 10) a.y = -10;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            // Occasional subtle traveling data pulse along the line
            if ((i + j) % 9 === 0) {
              const p = (t * 0.45 + i * 0.3) % 1;
              const px = a.x + (b.x - a.x) * p;
              const py = a.y + (b.y - a.y) * p;
              ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 2.4).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(px, py, 1.35, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Crisp softly pulsing node dots
      for (const n of nodes) {
        const glow = 0.16 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.8 + n.pulse));
        ctx.fillStyle = `rgba(255, 255, 255, ${glow.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return <canvas ref={canvasRef} className="portal-cyber-canvas" aria-hidden="true" />;
}
