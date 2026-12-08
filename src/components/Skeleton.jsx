import './skeleton.css';

/**
 * Generic shimmering skeleton block.
 * Usage: <Skeleton w="100%" h="20px" radius="8px" />
 */
export function Skeleton({ w = '100%', h = '16px', radius = '8px', style = {}, className = '' }) {
  return (
    <span
      className={`sk-block ${className}`}
      style={{ width: w, height: h, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

/** A line of skeleton text — several widths, like paragraph placeholders. */
export function SkeletonText({ lines = 3, lastWidth = '60%' }) {
  return (
    <div className="sk-text-group">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          h="14px"
          w={i === lines - 1 ? lastWidth : '100%'}
          style={{ marginBottom: i === lines - 1 ? 0 : 10 }}
        />
      ))}
    </div>
  );
}

/** A card-shaped skeleton: image + title + subtitle. Used for event/team/alumni grids. */
export function SkeletonCard({ imgH = '180px' }) {
  return (
    <div className="sk-card">
      <Skeleton h={imgH} radius="14px" />
      <div style={{ marginTop: 14 }}>
        <Skeleton h="16px" w="80%" />
        <Skeleton h="12px" w="50%" style={{ marginTop: 8 }} />
      </div>
    </div>
  );
}

/** Grid of N skeleton cards — drop-in while real data loads. */
export function SkeletonGrid({ count = 6, imgH = '180px' }) {
  return (
    <div className="sk-grid">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} imgH={imgH} />
      ))}
    </div>
  );
}

/** Full-page skeleton shown behind a route while its data/chunk loads. */
export function PageSkeleton() {
  return (
    <div className="container" style={{ paddingTop: 140, paddingBottom: 100 }}>
      <Skeleton h="14px" w="140px" style={{ marginBottom: 18 }} />
      <Skeleton h="44px" w="60%" style={{ marginBottom: 32 }} />
      <SkeletonGrid count={6} />
    </div>
  );
}
