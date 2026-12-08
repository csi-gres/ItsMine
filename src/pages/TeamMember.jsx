import { useEffect, useRef, useState } from 'react';
import { asset, pageUrl } from '../lib/asset';
import { Link, useParams } from 'react-router-dom';
import { sb } from '../lib/supabase';
import { getTeamRole } from '../lib/teamRoles';
import { Skeleton, SkeletonText } from '../components/Skeleton';
import CertificateQR from '../components/CertificateQR';
import '../styles/member-profile.css';

const divisionRoles = {
  advisors: [
    'Guide the chapter’s student leaders and initiatives',
    'Share academic and professional perspective',
    'Support a thoughtful, inclusive learning community',
  ],
  'senior management': [
    'Set priorities and direction for chapter activities',
    'Coordinate the chapter’s leadership team',
    'Represent CSI GRIET across the institute community',
  ],
  management: [
    'Plan and coordinate chapter programs',
    'Support collaboration between chapter divisions',
    'Help deliver well-organized events and initiatives',
  ],
  technical: [
    'Develop technical learning opportunities for members',
    'Support workshops, projects, and technical events',
    'Encourage hands-on learning and peer collaboration',
  ],
  finance: [
    'Support budget planning for chapter initiatives',
    'Track event expenses and financial records',
    'Promote responsible use of chapter resources',
  ],
  general: [
    'Contribute to CSI GRIET chapter initiatives',
    'Collaborate with members across the chapter',
    'Support a welcoming, learning-focused community',
  ],
};

function getDivision(member) {
  return member.role_group || (member.category === 'faculty' ? 'Faculty Advisors' : 'CSI GRIET');
}

function getDivisionRoles(division) {
  const normalized = division.toLowerCase();
  if (normalized.includes('advisor') || normalized.includes('faculty')) return divisionRoles.advisors;
  if (normalized.includes('senior')) return divisionRoles['senior management'];
  if (normalized.includes('technical') || normalized.includes('tech')) return divisionRoles.technical;
  if (normalized.includes('finance')) return divisionRoles.finance;
  if (normalized.includes('management')) return divisionRoles.management;
  return divisionRoles.general;
}

function avatar(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'CSI GRIET')}&size=600&background=162848&color=90caf9&bold=true`;
}

function SocialLink({ href, label, icon }) {
  if (!href) return null;
  return (
    <a className="member-social-link" href={href} target="_blank" rel="noopener noreferrer">
      <i className={icon} aria-hidden="true" />
      {label}
    </a>
  );
}

function MemberIdFront({ member, memberPhoto, role, division, interactive = false }) {
  return (
    <div className="member-id-card member-id-card--vertical">
      <div className="member-id-card-top">
        <div className="member-id-slot" aria-hidden="true" />
        <div className="member-id-card-head">
          <div className="member-id-logos">
            <img src={asset('/assets/images/csi-logo.png')} alt="CSI logo" />
            <span />
            <img src={asset('/assets/images/griet-logo.png')} alt="GRIET logo" />
          </div>
          <div className="member-id-org">
            <strong>CSI GRIET</strong>
            <small>STUDENT CHAPTER</small>
          </div>
          <div className="member-id-card-mark">
            {member.category === 'faculty' ? 'FACULTY' : 'CORE TEAM'}
          </div>
        </div>
      </div>

      <div className="member-id-photo-band">
        <div className="member-id-photo-backdrop" aria-hidden="true" />
        <div className="member-id-photo-frame">
          <img className="member-id-photo" src={memberPhoto} alt="" crossOrigin="anonymous" />
          <span className="member-id-photo-tag">CSI · SB</span>
        </div>
      </div>

      <div className="member-id-identity">
        <strong className="member-id-name">{member.name || 'CSI GRIET Member'}</strong>
        <span className="member-id-role-pill">{role}</span>
      </div>

      <div className="member-id-meta-grid">
        <div className="member-id-meta-cell">
          <span className="member-id-label">DIVISION</span>
          <strong className="member-id-value">{division}</strong>
        </div>
        <div className="member-id-meta-cell">
          <span className="member-id-label">{member.department ? 'DEPARTMENT' : 'CHAPTER'}</span>
          <strong className="member-id-value">{member.department || 'GRIET, Hyderabad'}</strong>
        </div>
      </div>

      <div className="member-id-card-foot">
        <span>CORE TEAM CREDENTIAL</span>
        <span>{interactive ? 'CLICK TO FLIP ↻' : 'FRONT · CSI GRIET'}</span>
      </div>
    </div>
  );
}

function MemberIdBack({ member, role, division, profileUrl, interactive = false }) {
  return (
    <div className="member-id-card member-id-card--vertical member-id-card--back">
      <div className="member-id-card-top">
        <div className="member-id-slot" aria-hidden="true" />
        <div className="member-id-back-head">
          <div>
            <small>CORE TEAM CREDENTIAL · BACK</small>
            <strong>CSI SB · GRIET HYDERABAD</strong>
          </div>
          <i className="fa-solid fa-shield-halved member-id-back-shield" aria-hidden="true" />
        </div>
      </div>

      <div className="member-id-back-qr-stage">
        <div className="member-id-qr member-id-qr--back">
          <CertificateQR
            value={profileUrl}
            size={92}
            level="H"
            marginSize={1}
            fgColor="#0a2463"
            bgColor="#ffffff"
            markerOuterColor="#0a2463"
            markerInnerColor="#1e4fa3"
            title="Scan to verify team member"
          />
        </div>
        <span className="member-id-back-scan">SCAN QR TO VERIFY PROFILE</span>
      </div>

      <dl className="member-id-back-details">
        <div>
          <dt>HOLDER</dt>
          <dd>{member.name || 'CSI GRIET Member'}</dd>
        </div>
        <div>
          <dt>DESIGNATION</dt>
          <dd>{role}</dd>
        </div>
        <div>
          <dt>DIVISION</dt>
          <dd>{division}</dd>
        </div>
        <div>
          <dt>INSTITUTE</dt>
          <dd>{member.department ? `${member.department} · GRIET` : 'GRIET, Bachupally'}</dd>
        </div>
        <div>
          <dt>CREDENTIAL ID</dt>
          <dd className="member-id-code">{member.id}</dd>
        </div>
      </dl>

      <div className="member-id-card-foot">
        <span>AUTHORIZED BY CSI GRIET</span>
        <span>{interactive ? 'CLICK TO FLIP ↻' : 'BACK · VERIFIED'}</span>
      </div>
    </div>
  );
}

export default function TeamMember() {
  const { id } = useParams();
  const exportRef = useRef(null);
  const stageRef = useRef(null);
  const downloadedTimerRef = useRef(null);
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => () => {
    if (downloadedTimerRef.current) window.clearTimeout(downloadedTimerRef.current);
  }, []);

  useEffect(() => {
    let active = true;
    setMember(null);
    setFlipped(false);
    setLoading(true);
    setError('');

    sb.from('team_members').select('*').eq('id', id).maybeSingle()
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        if (!data) throw new Error('No team member matches this profile link.');
        if (active) setMember(data);
      })
      .catch((loadError) => {
        console.error('Team member profile failed to load:', loadError.message);
        if (active) setError(loadError.message);
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [id]);

  const handlePointerMove = (event) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 9).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const downloadIdCard = async () => {
    if (!exportRef.current || downloading) return;
    if (downloadedTimerRef.current) window.clearTimeout(downloadedTimerRef.current);
    setDownloading(true);
    setDownloaded(false);
    setDownloadError('');
    try {
      if (typeof window.html2canvas !== 'function') {
        throw new Error('Card export is unavailable. Refresh the page and try again.');
      }

      if (document.fonts?.ready) await document.fonts.ready;
      const canvas = await window.html2canvas(exportRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#f3f5fa',
      });
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error('The ID card image could not be created.'));
        }, 'image/png');
      });
      const url = URL.createObjectURL(blob);
      const download = document.createElement('a');
      download.href = url;
      download.download = `CSI-GRIET-ID-${member.id}.png`;
      download.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloaded(true);
      downloadedTimerRef.current = window.setTimeout(() => setDownloaded(false), 2400);
    } catch (downloadFailure) {
      console.error('CSI GRIET ID card download failed:', downloadFailure.message);
      setDownloadError(downloadFailure.message);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <section className="member-profile-page">
        <div className="container member-profile-loading" aria-label="Loading team member profile" aria-busy="true">
          <Skeleton h="14px" w="180px" radius="4px" style={{ marginBottom: 34 }} />
          <Skeleton h="48px" w="min(520px, 85%)" radius="8px" style={{ marginBottom: 20 }} />
          <SkeletonText lines={3} lastWidth="70%" />
          <div className="member-profile-loading-card"><Skeleton h="280px" radius="18px" /></div>
        </div>
      </section>
    );
  }

  if (error || !member) {
    return (
      <section className="member-profile-page">
        <div className="container member-profile-error" role="alert">
          <span className="member-profile-kicker">CSI GRIET · PEOPLE</span>
          <h1>Profile unavailable</h1>
          <p>{error || 'This team member profile could not be found.'}</p>
          <Link className="member-back-link" to="/team"><i className="fa-solid fa-arrow-left" /> Back to the team</Link>
        </div>
      </section>
    );
  }

  const division = getDivision(member);
  const role = member.role || 'CSI GRIET Member';
  const profileUrl = `${pageUrl(`/team/${encodeURIComponent(member.id)}`)}`;
  const memberPhoto = member.image_url || avatar(member.name);
  const appointed = getTeamRole(member);
  const roles = getDivisionRoles(division);

  return (
    <section className="member-profile-page">
      <div className="container">
        <div className="member-profile-breadcrumb">
          <Link className="member-back-link" to="/team"><i className="fa-solid fa-arrow-left" /> All team members</Link>
          <span>Member profile</span>
        </div>

        <header className="member-profile-hero">
          <figure className="member-profile-portrait">
            <img src={memberPhoto} alt={member.name || 'CSI GRIET member'} crossOrigin="anonymous" />
            <figcaption>CSI GRIET · Student Chapter</figcaption>
          </figure>

          <div className="member-profile-hero-copy">
            <div className="member-profile-kicker">Team profile</div>
            <h1>{member.name || 'CSI GRIET Member'}</h1>
            <p className="member-profile-role">{role}</p>

            <dl className="member-facts">
              <div><dt>Division</dt><dd>{division}</dd></div>
              {member.department && <div><dt>Department</dt><dd>{member.department}</dd></div>}
              {appointed && <div><dt>{appointed.factLabel}</dt><dd>{appointed.title}</dd></div>}
              <div><dt>Chapter</dt><dd>CSI GRIET, Hyderabad</dd></div>
            </dl>

            <div className="member-profile-socials">
              <SocialLink href={member.linkedin} label="LinkedIn" icon="fa-brands fa-linkedin-in" />
              <SocialLink href={member.instagram} label="Instagram" icon="fa-brands fa-instagram" />
              <SocialLink href={member.github} label="GitHub" icon="fa-brands fa-github" />
            </div>
          </div>
        </header>

        <div className="member-profile-content">
          <div className="member-profile-sections">
            <section className="member-content-card member-roles-card" aria-labelledby="member-roles-heading">
              <div className="member-section-label">{appointed ? appointed.title : 'Chapter contribution'}</div>
              <h2 id="member-roles-heading">Roles &amp; Responsibilities</h2>
              <ol className="member-roles-list">
                {appointed
                  ? appointed.responsibilities.map(([title, text], index) => (
                    <li key={title}>
                      <span className="member-role-number">{String(index + 1).padStart(2, '0')}</span>
                      <span><strong className="member-role-title">{title}</strong>{text}</span>
                    </li>
                  ))
                  : roles.map((item, index) => (
                    <li key={item}><span className="member-role-number">{String(index + 1).padStart(2, '0')}</span><span>{item}</span></li>
                  ))}
              </ol>
            </section>
          </div>

          <aside className="member-id-panel" aria-label="Downloadable Core Team digital credential">
            <div className="member-id-panel-heading">
              <div>
                <div className="member-section-label">DIGITAL CREDENTIAL</div>
                <h2>Core Team Card</h2>
              </div>
              <i className="fa-solid fa-id-card" aria-hidden="true" />
            </div>

            <div
              key={member.id}
              ref={stageRef}
              className={`member-id-stage${flipped ? ' is-flipped' : ''}${downloading ? ' is-downloading' : ''}${downloaded ? ' is-downloaded' : ''}`}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={() => setFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((prev) => !prev);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={flipped ? 'Core Team Card showing back side with QR code. Click to flip to front.' : 'Core Team Card showing front side. Click to flip to back for QR code.'}
            >
              <div className="member-id-tilt">
                <div className="member-id-flipper">
                  <div className="member-id-face member-id-face--front">
                    <MemberIdFront member={member} memberPhoto={memberPhoto} role={role} division={division} interactive />
                  </div>
                  <div className="member-id-face member-id-face--back">
                    <MemberIdBack member={member} role={role} division={division} profileUrl={profileUrl} interactive />
                  </div>
                </div>
              </div>
            </div>

            <div className="member-id-actions">
              <button
                type="button"
                className={`member-id-flip-btn${flipped ? ' is-flipped' : ''}`}
                onClick={() => setFlipped((prev) => !prev)}
              >
                <i className="fa-solid fa-rotate" aria-hidden="true" />
                {flipped ? 'Show Front' : 'Flip for QR & Details'}
              </button>

              <button
                type="button"
                className={`member-id-download${downloading ? ' is-downloading' : ''}${downloaded ? ' is-downloaded' : ''}`}
                onClick={downloadIdCard}
                disabled={downloading}
              >
                <i
                  className={`fa-solid ${downloading ? 'fa-spinner fa-spin' : downloaded ? 'fa-circle-check' : 'fa-download'}`}
                  aria-hidden="true"
                />
                {downloading ? 'Preparing…' : downloaded ? 'Downloaded' : 'Download Card'}
              </button>
            </div>
            {downloadError && <p className="member-id-error" role="alert">{downloadError}</p>}
            <p className="member-id-note">
              <strong>Note:</strong> This is not a CSI membership card — it is an official digital credential of the <strong>CSI GRIET Core Team</strong>. Click the card to flip; download saves front &amp; back with QR verification.
            </p>

            {/* Off-screen flat dual-sided sheet captured by html2canvas so both front & back export cleanly */}
            <div id="memberIdExportWrapper" aria-hidden="true">
              <div className="member-id-export-sheet" ref={exportRef}>
                <div className="member-id-export-card">
                  <MemberIdFront member={member} memberPhoto={memberPhoto} role={role} division={division} />
                </div>
                <div className="member-id-export-card">
                  <MemberIdBack member={member} role={role} division={division} profileUrl={profileUrl} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
