import { PageSkeleton } from '../components/Skeleton';

/**
 * Placeholder route — shown while this page's real content is migrated
 * from the old vanilla-JS partial in a later step. Keeps the skeleton
 * loading pattern consistent site-wide in the meantime.
 */
export default function StubPage({ title }) {
  return (
    <div>
      <PageSkeleton />
      <p style={{ textAlign: 'center', color: 'var(--muted)', marginTop: -60, paddingBottom: 60 }}>
        {title} — migration pending
      </p>
    </div>
  );
}
