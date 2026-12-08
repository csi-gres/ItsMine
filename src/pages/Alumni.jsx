import { useEffect, useState } from 'react';
import { sb, cache } from '../lib/supabase';
import { SkeletonGrid } from '../components/Skeleton';

const rotations = ['-1.5deg', '1deg', '-0.8deg', '1.8deg', '0deg', '-1.2deg'];

function avatar(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'CSI GRIET')}&size=200&background=e8f0fe&color=0a2463&bold=true`;
}

export default function Alumni() {
  const [alumni, setAlumni] = useState(cache.get('alumni') || []);
  const [loading, setLoading] = useState(!cache.get('alumni'));
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (cache.get('alumni')) {
      setLoading(false);
      return () => { active = false; };
    }
    sb.from('alumni').select('*').order('batch', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (queryError) throw queryError;
        const rows = data || [];
        cache.set('alumni', rows);
        if (active) {
          setAlumni(rows);
          setLoading(false);
        }
      })
      .catch((loadError) => {
        console.error('Alumni data failed to load:', loadError.message);
        if (active) {
          setError(`Alumni profiles could not be loaded: ${loadError.message}`);
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="alumni-section">
      <div className="container">
        <header style={{ marginBottom: '3rem' }} data-aos="fade-up">
          <div className="eyebrow" style={{ marginBottom: 12 }}>Alumni Network</div>
          <h1 className="display-lg">Standing on the<br /><span className="alumni-title-accent">shoulders of giants</span></h1>
          <p className="body-lg" style={{ maxWidth: 520, marginTop: '1rem' }}>Our alumni are shaping the future at top companies worldwide. Their journey started right here at GRIET.</p>
        </header>
        {error && <div className="empty-state" style={{ gridColumn: '1 / -1' }} role="alert">{error}</div>}
        {loading && <div aria-label="Loading alumni profiles" aria-busy="true"><SkeletonGrid count={6} imgH="220px" /></div>}
        {!loading && !error && alumni.length === 0 && <div className="empty-state">Alumni profiles coming soon.</div>}
        <div className="alumni-wall">
          {alumni.map((person, index) => (
            <article className="alumni-card" style={{ '--tilt': rotations[index % rotations.length] }} key={person.id || person.name}>
              <div className="alumni-card-img"><img src={person.image_url || avatar(person.name)} alt={person.name} loading="lazy" /></div>
              <div className="alumni-card-info">
                <h4>{person.name}</h4>
                {person.position && <p className="alumni-position">{person.position}</p>}
                {person.company && <p className="alumni-company"><i className="fa-solid fa-building" />{person.company}</p>}
                <div className="alumni-card-meta">
                  {person.batch && <div className="alumni-badge"><i className="fa-solid fa-graduation-cap" />Batch {person.batch}</div>}
                  {person.linkedin && <a className="alumni-linkedin" href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`}><i className="fa-brands fa-linkedin-in" /></a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
