import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sb, cache } from '../lib/supabase';
import { Skeleton, SkeletonGrid } from '../components/Skeleton';

const CACHE_KEY = 'team_members_v2'; // v2: rows are now ordered by sort_order

// Display order of the sections on the team page (Faculty Advisors always comes first, above the core team).
const GROUP_ORDER = [
  'advisors', 'faculty advisors',
  'senior management', 'management', 'technical', 'operations', 'cr',
  'social media management', 'design', 'documentation',
];
const GROUP_ALIASES = { 'social media': 'social media management', 'social media team': 'social media management' };

function groupRank(name = '') {
  const key = name.toLowerCase().replace(/\s+/g, ' ').trim();
  const index = GROUP_ORDER.indexOf(GROUP_ALIASES[key] || key);
  return index < 0 ? GROUP_ORDER.length : index; // unknown groups go last
}

/** Ascending sort_order from the DB; rows without one go last, ties keep DB order. */
function bySortOrder(a, b) {
  const av = a.sort_order == null ? Infinity : Number(a.sort_order);
  const bv = b.sort_order == null ? Infinity : Number(b.sort_order);
  if (av === bv) return 0;
  return av < bv ? -1 : 1;
}

function avatar(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'CSI GRIET')}&size=200&background=162848&color=90caf9&bold=true`;
}

export default function Team() {
  const [members, setMembers] = useState(cache.get(CACHE_KEY) || []);
  const [loading, setLoading] = useState(!cache.get(CACHE_KEY));
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (cache.get(CACHE_KEY)) {
      setLoading(false);
      return () => { active = false; };
    }
    sb.from('team_members').select('*').order('sort_order', { ascending: true, nullsFirst: false })
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        const rows = [...(data || [])].sort(bySortOrder);
        cache.set(CACHE_KEY, rows);
        if (active) {
          setMembers(rows);
          setLoading(false);
        }
      })
      .catch((loadError) => {
        console.error('Team data failed to load:', loadError.message);
        if (active) {
          setError(`Team profiles could not be loaded: ${loadError.message}`);
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  const faculty = useMemo(() => members.filter((member) => member.category === 'faculty'), [members]);
  const core = useMemo(() => members.filter((member) => member.category !== 'faculty'), [members]);
  // Sections follow GROUP_ORDER; members inside each section keep their sort_order. Unlisted groups come last, by sort_order.
  const groups = useMemo(() => {
    const map = new Map();
    core.forEach((member) => {
      const name = member.role_group || 'General';
      if (!map.has(name)) map.set(name, []);
      map.get(name).push(member);
    });
    return [...map.entries()].sort(([a], [b]) => groupRank(a) - groupRank(b)); // stable: ties keep sort_order order
  }, [core]);

  const photo = (member) => member.image_url || avatar(member.name);

  return (
    <>
      <section className="team-section">
        <div className="container">
          <header style={{ marginBottom: '3.5rem', textAlign: 'center' }} data-aos="fade-up">
            <div className="eyebrow" style={{ marginBottom: 12 }}>The People</div>
            <h1 className="display-lg">The minds behind<br /><span className="team-title-accent">CSI GRIET</span></h1>
            <p className="body-md" style={{ marginTop: '1rem', maxWidth: 480, marginLeft: 'auto', marginRight: 'auto' }}>The passionate people who make the magic happen. <span style={{ color: 'var(--csi-accent)', fontWeight: 600 }}>Click any card to view their profile.</span></p>
          </header>
          {error && <div className="empty-state" role="alert">{error}</div>}
          <section style={{ marginBottom: '4rem' }} data-aos="fade-up">
            <h2 className="team-heading"><span className="team-heading-text">Faculty Advisors</span>{!loading && faculty.length > 0 && <span className="team-heading-count" aria-label={`${faculty.length} advisors`}>{String(faculty.length).padStart(2, '0')}</span>}</h2>
            <div className="faculty-grid" aria-busy={loading}>
              {loading && Array.from({ length: 3 }, (_, index) => (
                <div className="faculty-loading-card" key={index} aria-hidden="true">
                  <Skeleton w="88px" h="88px" radius="50%" style={{ margin: '0 auto 16px' }} />
                  <Skeleton h="16px" w="70%" style={{ margin: '0 auto 10px' }} />
                  <Skeleton h="12px" w="50%" style={{ margin: '0 auto' }} />
                </div>
              ))}
              {faculty.map((member) => (
                <Link className="faculty-card" to={`/team/${member.id}`} key={member.id || member.name}>
                  <div className="faculty-photo"><img src={photo(member)} alt={member.name} loading="lazy" /></div>
                  <h4>{member.name}</h4>
                  <p className="designation">{member.role}{member.department && <><br /><span className="faculty-department">{member.department}</span></>}</p>
                  <div className="faculty-hint">View full profile <i className="fa-solid fa-arrow-right" aria-hidden="true" /></div>
                </Link>
              ))}
              {!loading && !error && faculty.length === 0 && <div className="empty-state">Faculty profiles coming soon.</div>}
            </div>
          </section>
          <section data-aos="fade-up">
            <h2 className="team-heading"><span className="team-heading-text">Core Team</span>{!loading && core.length > 0 && <span className="team-heading-count" aria-label={`${core.length} members`}>{String(core.length).padStart(2, '0')}</span>}</h2>
            {loading && <div aria-label="Loading core team" aria-busy="true"><SkeletonGrid count={6} imgH="190px" /></div>}
            {!loading && !core.length && !error && <div className="empty-state">Core team profiles coming soon.</div>}
            {core.length > 0 && (
              <div className="core-section">
                <div className="team-flip-hint"><span>Choose a member to view their CSI GRIET profile</span></div>
                {groups.map(([groupName, groupMembers]) => (
                  <div className="role-group-section" key={groupName}>
                    <div className="role-group-label">{groupName}</div>
                    <div className="role-group-grid">
                      {groupMembers.map((member) => (
                        <Link className="core-card" to={`/team/${member.id}`} key={member.id || member.name} aria-label={`View profile for ${member.name}`}>
                          <span className="core-card-inner">
                            <span className="core-card-front">
                              <span className="core-photo"><img src={photo(member)} alt="" loading="lazy" /></span>
                              <span className="core-name">{member.name}</span><span className="role">{member.role || ''}</span>
                              <span className="core-card-link">View profile <i className="fa-solid fa-arrow-right" aria-hidden="true" /></span>
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </>
  );
}
