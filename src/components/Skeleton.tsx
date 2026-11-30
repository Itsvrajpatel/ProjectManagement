/** A pulsing grey placeholder block (animation is skipped for reduced-motion users). */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800 ${className}`}
    />
  )
}

/** Same shape as the real dashboard, so the page doesn't jump when data arrives. */
export default function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading projects">
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[74px]" />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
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
