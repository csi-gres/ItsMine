import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { asset } from '../../lib/asset';
import './cyber-case-reel.css';

const CASE_SCENES = [
  {
    id: '01',
    stamp: 'EVIDENCE',
    title: 'Financial Breach',
    tapeA: ['COSMOS BANK', '₹94.42 CRORE', 'PROXY ATM SWITCH', 'CLONED CARDS', '28 COUNTRIES'],
    tapeB: ['SWIFT BREACH', '₹13.92 CR HONG KONG', '15,000 TXNS', 'LAZARUS SUSPECTED', 'CBS SAFE'],
  },
  {
    id: '02',
    stamp: 'ALERT',
    title: 'System Intrusion',
    tapeA: ['SYSTEM INTRUSION', 'ZERO-DAY EXPLOIT', 'MFA BYPASS', 'CREDENTIAL DUMP', 'ACCESS DENIED'],
    tapeB: ['WARNING!', 'DATA EXFILTRATION', 'RANSOMWARE', 'PRIVILEGE ESCALATION', 'LATERAL MOVEMENT'],
  },
  {
    id: '03',
    stamp: 'BREACHED',
    title: 'Vault Fracture',
    tapeA: ['BSC TOKEN HUB', '$570M EXPLOIT', '2M BNB MINTED', 'IAVL MERKLE TREE', 'PROOF FORGERY'],
    tapeB: ['CROSS-CHAIN BRIDGE', 'BEACON CHAIN', 'VALIDATOR HALT', 'STATE BYPASS', 'HARD FORK'],
  },
  {
    id: '04',
    stamp: 'CLASSIFIED',
    title: 'Source Exploit',
    tapeA: ['CVE-2024-4577', 'CVSS 9.8', 'PHP-CGI RCE', 'ARGUMENT INJECTION', 'BEST-FIT MAPPING'],
    tapeB: ['CP932 / CP936 / CP950', 'SOFT HYPHEN 0x2D', 'BYPASS CVE-2012-1823', 'ALLOW_URL_INCLUDE', 'WEBSHELL'],
  },
  {
    id: '05',
    stamp: 'SEALED',
    title: 'Key Compromise',
    tapeA: ['ROCA CVE-2017-15361', 'PRIME FACTORIZATION', 'COPPERSMITH', 'RSA-2048', 'TPM / SMART CARDS'],
    tapeB: ['BLEICHENBACHER', 'ROBOT ATTACK', 'PKCS #1 V1.5', 'PADDING ORACLE', 'DEBIAN CVE-2008-0166'],
  },
  {
    id: '06',
    stamp: 'FINALE',
    title: 'Join Us',
    tapeA: ['CYBERXPLORE', 'JAN 20, 21 & 22', 'CTF CHALLENGES', 'MODE: SOLO', 'CHALLENGE-BASED LEARNING'],
    tapeB: ['HANDS-ON LEARNING', 'REAL-WORLD EXPLANATIVE LEARNING', 'PRIZES WORTH ₹3,000', 'CSI GRIET'],
  },
];

// Synced tightly to trimmed 30.0s beat-drop MP3 (5.0s per scene × 6 scenes = 30.0s)
const FRAME_DURATION_MS = 5000;
const TOTAL_FRAMES = CASE_SCENES.length;
const TOTAL_DURATION_MS = FRAME_DURATION_MS * TOTAL_FRAMES;
const AUDIO_SRC = '/assets/audio/cyberxplore-theme.mp3';

function formatTimecode(elapsedMs) {
  const totalSec = Math.floor(elapsedMs / 1000);
  const mins = Math.floor(totalSec / 60) % 60;
  const secs = totalSec % 60;
  const frame = Math.floor(((elapsedMs % 1000) / 1000) * 24);
  const pad = (n) => String(n).padStart(2, '0');
  return `00:${pad(mins)}:${pad(secs)}:${pad(frame)}`;
}

/* -------------------- SCENE 01: Financial Breach (Cosmos Bank Pune) -------------------- */
function SceneFinancialBreach() {
  const bars = [18, 28, 22, 42, 36, 58, 50, 74, 66, 92];
  return (
    <div className="scn scn-1">
      <div className="scn1-glow" />
      <div className="scn1-matrix" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} style={{ left: `${i * 10 + 1.5}%`, animationDelay: `${-i * 0.42}s` }}>
            0 1 0 1 1 0 0 1 0 1 1 0 1 0 0 1 0 1
          </span>
        ))}
      </div>

      <div className="scn1-bank">
        <div className="scn1-roof" />
        <div className="scn1-entablature" />
        <div className="scn1-pillars"><span /><span /><span /><span /></div>
        <div className="scn1-rupee">₹</div>
        <div className="scn1-steps" />
      </div>

      <div className="scn1-bars">
        {bars.map((h, i) => (
          <span key={i} style={{ '--bh': `${h}%`, animationDelay: `${i * 0.08}s` }} />
        ))}
      </div>
      <svg className="scn1-line-svg" viewBox="0 0 600 220" preserveAspectRatio="none">
        <polyline
          className="scn1-polyline"
          points="0,205 65,178 125,186 190,136 250,148 320,98 380,112 455,60 515,74 600,18"
        />
      </svg>

      <div className="scn1-lock">
        <div className="scn1-shackle" />
        <div className="scn1-lock-body">
          <div className="scn1-keyhole" />
        </div>
      </div>
    </div>
  );
}

/* -------------------- SCENE 02: System Intrusion -------------------- */
function SceneSystemIntrusion() {
  const orbits = [
    { icon: 'fa-building-columns', label: 'BANK', angle: -90 },
    { icon: 'fa-credit-card', label: 'CARD', angle: -18 },
    { icon: 'fa-envelope', label: 'MAIL', angle: 54 },
    { icon: 'fa-folder-open', label: 'FILES', angle: 126 },
    { icon: 'fa-lock-open', label: 'ACCESS', angle: 198 },
  ];
  return (
    <div className="scn scn-2">
      <div className="scn2-radial" />
      <div className="scn2-pulse-ring r1" />
      <div className="scn2-pulse-ring r2" />
      <div className="scn2-pulse-ring r3" />

      <div className="scn2-binary" aria-hidden="true">
        <span className="b1">10110</span>
        <span className="b2">01001</span>
        <span className="b3">11010</span>
        <span className="b4">00111</span>
      </div>

      <div className="scn2-orbit-ring">
        {orbits.map((item, i) => (
          <div
            className="scn2-node"
            key={item.label}
            style={{ '--ang': `${item.angle}deg`, animationDelay: `${i * 0.14}s` }}
          >
            <i className={`fa-solid ${item.icon}`} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="scn2-triangle-wrap">
        <svg viewBox="0 0 180 160" className="scn2-tri-svg">
          <polygon points="90,12 168,146 12,146" className="scn2-tri-fill" />
          <polygon points="90,12 168,146 12,146" className="scn2-tri-stroke" />
          <rect x="83" y="54" width="14" height="52" rx="7" className="scn2-bang" />
          <circle cx="90" cy="124" r="8" className="scn2-bang" />
        </svg>
        <span className="scn2-warn-text">WARNING !</span>
      </div>
    </div>
  );
}

/* -------------------- SCENE 03: Vault Fracture (Binance BSC Token Hub) -------------------- */
function SceneVaultFracture() {
  const candles = [
    { h: 52, t: 30, down: false },
    { h: 38, t: 42, down: true },
    { h: 64, t: 24, down: false },
    { h: 58, t: 34, down: true },
    { h: 72, t: 26, down: true },
    { h: 46, t: 48, down: true },
    { h: 80, t: 22, down: true },
    { h: 56, t: 44, down: false },
    { h: 88, t: 18, down: true },
    { h: 66, t: 38, down: true },
    { h: 74, t: 26, down: true },
  ];
  return (
    <div className="scn scn-3">
      <div className="scn3-grid-floor" />
      <div className="scn3-candles">
        {candles.map((c, i) => (
          <div
            className={`scn3-candle${c.down ? ' is-down' : ' is-up'}`}
            key={i}
            style={{ '--ch': `${c.h}%`, '--ct': `${c.t}%`, animationDelay: `${i * 0.08}s` }}
          >
            <i className="scn3-wick" />
            <b className="scn3-body" />
          </div>
        ))}
      </div>

      <div className="scn3-lock-fracture">
        <div className="scn3-half scn3-half--l">
          <div className="scn3-arc-l" />
          <div className="scn3-slab-l" />
        </div>
        <div className="scn3-half scn3-half--r">
          <div className="scn3-arc-r" />
          <div className="scn3-slab-r" />
        </div>
        <div className="scn3-crack-flash" />
      </div>

      <div className="scn3-coins">
        <div className="scn3-coin c1"><span>₿</span></div>
        <div className="scn3-coin c2"><span>Ξ</span></div>
        <div className="scn3-coin c3"><span>◈</span></div>
      </div>
    </div>
  );
}

/* -------------------- SCENE 04: Source Exploit (PHP CVE-2024-4577) -------------------- */
function SceneSourceExploit() {
  return (
    <div className="scn scn-4">
      <div className="scn4-ambient-l" />
      <div className="scn4-ambient-r" />
      <div className="scn4-floor" />

      <div className="scn4-beams" aria-hidden="true">
        <span style={{ left: '54%', animationDelay: '0s' }} />
        <span style={{ left: '59%', animationDelay: '0.45s' }} />
        <span style={{ left: '63%', animationDelay: '0.9s' }} />
      </div>

      <div className="scn4-monolith">
        <div className="scn4-code-header">&lt;?php</div>
        <div className="scn4-code-lines">
          <span className="l1" />
          <span className="l2" />
          <span className="l3 is-hot" />
          <span className="l4" />
          <span className="l5" />
          <span className="l6 is-hot" />
        </div>
        <svg className="scn4-crack-svg" viewBox="0 0 180 220" preserveAspectRatio="none">
          <polyline className="scn4-crack-glow" points="142,0 132,48 148,86 124,132 138,166 112,220" />
          <polyline className="scn4-crack-core" points="142,0 132,48 148,86 124,132 138,166 112,220" />
        </svg>
      </div>

      <div className="scn4-shards" aria-hidden="true">
        <span className="s1" /><span className="s2" /><span className="s3" /><span className="s4" /><span className="s5" />
      </div>
    </div>
  );
}

/* -------------------- SCENE 05: Key Compromise (RSA — ROCA / Bleichenbacher) -------------------- */
function SceneKeyCompromise() {
  return (
    <div className="scn scn-5">
      <div className="scn5-spotlight" />
      <div className="scn5-cipher-ring" aria-hidden="true">
        <span>0x9F · RSA · 2048 · ROCA · KEY · PKCS#1 ·</span>
      </div>

      <div className="scn5-key-assembly">
        <svg viewBox="0 0 360 150" className="scn5-key-svg">
          <defs>
            <linearGradient id="goldKeyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <circle cx="268" cy="70" r="42" fill="none" stroke="url(#goldKeyGrad)" strokeWidth="18" />
          <circle cx="268" cy="70" r="24" fill="none" stroke="#451a03" strokeWidth="3" opacity="0.45" />
          <rect x="64" y="60" width="166" height="20" rx="6" fill="url(#goldKeyGrad)" />
          <rect x="74" y="80" width="22" height="36" rx="4" fill="url(#goldKeyGrad)" />
          <rect x="106" y="80" width="18" height="26" rx="3" fill="url(#goldKeyGrad)" />
          <rect x="134" y="80" width="14" height="32" rx="3" fill="url(#goldKeyGrad)" />
          <line x1="78" y1="67" x2="220" y2="67" stroke="#fef9c3" strokeWidth="2.5" opacity="0.7" />
        </svg>

        <div className="scn5-tag-pendulum">
          <div className="scn5-cord" />
          <div className="scn5-tag">
            <span className="scn5-eyelet" />
            <strong>RSA</strong>
          </div>
        </div>
      </div>

      <div className="scn5-motes" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} style={{ left: `${8 + i * 7.6}%`, top: `${18 + (i % 4) * 18}%`, animationDelay: `${-i * 0.55}s` }} />
        ))}
      </div>
    </div>
  );
}

/* -------------------- SCENE 06: Join Us Finale -------------------- */
function SceneJoinFinale({ isFull, onRegister }) {
  return (
    <div className="scn scn-6">
      <div className="scn6-spot" />
      <div className="scn6-ring r1" />
      <div className="scn6-ring r2" />
      <div className="scn6-content">
        <span className="scn6-kicker">CYBERXPLORE · JAN 20, 21 &amp; 22</span>
        <h2 className="scn6-headline">
          Join us to know more.
        </h2>
        <p className="scn6-sub">
          How things really work — with real-world explanative &amp; hands-on learning.
        </p>
        {isFull && (
          <button type="button" className="scn6-cta" onClick={onRegister}>
            Register Now <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

function ReelViewport({ activeIndex, progress, elapsedMs, isFull, playing, tilt, onRegister }) {
  const current = CASE_SCENES[activeIndex];
  const stageStyle = isFull && tilt
    ? {
        transform: `perspective(1200px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`,
      }
    : undefined;

  const renderScene = (idx) => {
    if (idx === 0) return <SceneFinancialBreach />;
    if (idx === 1) return <SceneSystemIntrusion />;
    if (idx === 2) return <SceneVaultFracture />;
    if (idx === 3) return <SceneSourceExploit />;
    if (idx === 4) return <SceneKeyCompromise />;
    return <SceneJoinFinale isFull={isFull} onRegister={onRegister} />;
  };

  return (
    <div className={`ccr-viewport${isFull ? ' is-full' : ''}${playing ? '' : ' is-paused'}`}>
      <div className="ccr-3d-stage" style={stageStyle}>
        {CASE_SCENES.map((scene, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={scene.id}
              className={`ccr-slide${isActive ? ' is-active' : ''}`}
              aria-hidden={!isActive}
            >
              {isActive && renderScene(idx)}
            </div>
          );
        })}
      </div>

      {/* Per-case dynamic crossed diagonal marquees with REAL researched case keywords */}
      <div className="ccr-cross-tapes" aria-hidden="true" key={`tapes-${activeIndex}`}>
        <div className="ccr-tape ccr-tape--a">
          <div className="ccr-tape-track ccr-tape-fwd">
            {[...current.tapeA, ...current.tapeA, ...current.tapeA, ...current.tapeA].map((t, i) => (
              <span key={`ta-${i}`}>{t}<b>◆</b></span>
            ))}
          </div>
        </div>
        <div className="ccr-tape ccr-tape--b">
          <div className="ccr-tape-track ccr-tape-rev">
            {[...current.tapeB, ...current.tapeB, ...current.tapeB, ...current.tapeB].map((t, i) => (
              <span key={`tb-${i}`}>{t}<i /></span>
            ))}
          </div>
        </div>
      </div>

      {/* Cinema vignette, subtle grain, corner reticle */}
      <div className="ccr-vignette" aria-hidden="true" />
      <div className="ccr-grain" aria-hidden="true" />
      <div className="ccr-reticle" aria-hidden="true">
        <span className="ccr-corner tl" />
        <span className="ccr-corner tr" />
        <span className="ccr-corner bl" />
        <span className="ccr-corner br" />
      </div>

      {/* Minimal top forensic HUD (no titles or chrome text) */}
      <div className="ccr-hud-top">
        <span className="ccr-rec">
          <span className={`ccr-rec-dot${playing ? ' is-live' : ''}`} aria-hidden="true" />
          {playing ? 'REC' : 'PAUSED'}
        </span>
        <span className="ccr-tc">{formatTimecode(elapsedMs)}</span>
      </div>

      {!isFull && (
        <div className="ccr-mini-bottom">
          <span className="ccr-mini-expand" aria-hidden="true">
            <i className="fa-solid fa-expand" />
          </span>
        </div>
      )}

      {/* Ultra-slim segmented timeline along bottom edge */}
      <div className="ccr-progress" aria-hidden="true">
        {CASE_SCENES.map((scene, idx) => {
          let pct = 0;
          if (idx < activeIndex) pct = 100;
          else if (idx === activeIndex) pct = Math.min(100, progress * 100);
          return (
            <span className="ccr-prog-seg" key={scene.id}>
              <span className="ccr-prog-fill" style={{ width: `${pct}%` }} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function CyberCaseReel() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const audioRef = useRef(null);
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);
  const totalElapsedRef = useRef(0);

  // Sync visual timeline directly to audio when expanded & playing; otherwise drive via RAF
  useEffect(() => {
    if (!playing) {
      lastTickRef.current = 0;
      return undefined;
    }

    const tick = (now) => {
      if (!lastTickRef.current) lastTickRef.current = now;
      const dt = Math.min(100, now - lastTickRef.current);
      lastTickRef.current = now;

      const audio = audioRef.current;
      let tMs;
      if (expanded && audio && !audio.paused && Number.isFinite(audio.currentTime) && audio.currentTime >= 0) {
        tMs = (audio.currentTime * 1000) % TOTAL_DURATION_MS;
        totalElapsedRef.current = tMs;
      } else {
        totalElapsedRef.current = (totalElapsedRef.current + dt) % TOTAL_DURATION_MS;
        tMs = totalElapsedRef.current;
      }

      const idx = Math.floor(tMs / FRAME_DURATION_MS) % TOTAL_FRAMES;
      const prog = (tMs % FRAME_DURATION_MS) / FRAME_DURATION_MS;

      setActiveIndex(idx);
      setProgress(prog);
      setElapsedMs(tMs);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      lastTickRef.current = 0;
    };
  }, [playing, expanded]);

  // Control audio element cleanly with modal state & mute toggle
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    if (expanded && playing) {
      audio.play().catch(() => {
        /* ignore autoplay restrictions if browser blocks audio */
      });
    } else {
      audio.pause();
    }
  }, [expanded, playing, muted]);

  // Body scroll lock & keyboard shortcuts when full-screen is open
  useEffect(() => {
    if (!expanded) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
      else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  const handleOpen = () => {
    totalElapsedRef.current = 0;
    setActiveIndex(0);
    setProgress(0);
    setElapsedMs(0);
    setPlaying(true);
    setExpanded(true);

    // Start trimmed beat-drop MP3 immediately inside the click gesture
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.muted = muted;
      audio.play().catch(() => {});
    }
  };

  const handleClose = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setExpanded(false);
    setPlaying(true);
  }, []);

  const handleRegister = useCallback(() => {
    handleClose();
    navigate('/cyber-security/student/register');
  }, [handleClose, navigate]);

  const handlePointerMove = (e) => {
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 3.5, y: nx * 4.5 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <>
      <audio
        ref={audioRef}
        src={asset(AUDIO_SRC)}
        preload="metadata"
        loop
        playsInline
      />

      {/* Compact bottom-left floating live preview */}
      <button
        type="button"
        className="ccr-floating"
        onClick={handleOpen}
        aria-label="Open full-screen CyberXplore video"
      >
        <ReelViewport
          activeIndex={activeIndex}
          progress={progress}
          elapsedMs={elapsedMs}
          isFull={false}
          playing={playing}
        />
      </button>

      {/* Pure edge-to-edge 100vw × 100vh full-screen theater (no chrome text, no bottom list) */}
      {expanded &&
        createPortal(
          <div
            className="ccr-fullscreen"
            role="dialog"
            aria-modal="true"
            aria-label="CyberXplore reel"
            onMouseMove={handlePointerMove}
            onMouseLeave={resetTilt}
          >
            <ReelViewport
              activeIndex={activeIndex}
              progress={progress}
              elapsedMs={elapsedMs}
              isFull
              playing={playing}
              tilt={tilt}
              onRegister={handleRegister}
            />

            {/* Minimal icon-only floating controls */}
            <div className="ccr-fs-controls">
              <button
                type="button"
                className="ccr-icon-btn"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              >
                <i className={`fa-solid ${muted ? 'fa-volume-xmark' : 'fa-volume-high'}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ccr-icon-btn"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause' : 'Play'}
              >
                <i className={`fa-solid ${playing ? 'fa-pause' : 'fa-play'}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ccr-icon-btn"
                onClick={handleClose}
                aria-label="Close"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
