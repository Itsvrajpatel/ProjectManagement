/** A pulsing grey placeholder block (animation is skipped for reduced-motion users). */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-line motion-safe:animate-pulse ${className}`}
    />
  )
}

/** Same shape as the real dashboard, so the page doesn't jump when data arrives. */
export default function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading projects">
      <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,3fr)]">
        <Skeleton className="h-40 rounded-xl" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <Skeleton className="h-10" />
          <Skeleton className="h-8 w-2/3" />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
        <div className="space-y-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-48" />
        </div>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  )
}
