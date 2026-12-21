export function PageSkeleton({ label }: { label: string }) {
  return <section className="page-skeleton" aria-live="polite" aria-label={label}>
    <p>{label}</p>
    <div className="skeleton-line skeleton-title" />
    <div className="skeleton-line skeleton-copy" />
    <div className="skeleton-line skeleton-copy skeleton-copy-short" />
    <div className="skeleton-grid"><i /><i /><i /></div>
  </section>
}
