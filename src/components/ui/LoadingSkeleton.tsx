import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export function LoadingSkeleton({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div className={cn('animate-pulse space-y-3', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className="h-3 rounded-full bg-line/80" style={{ width: `${88 - index * 12}%` }} />
      ))}
    </div>
  )
}

export function CourseCardSkeleton() {
  return (
    <div className="panel animate-pulse rounded-2xl p-5" aria-hidden>
      <div className="h-24 rounded-xl bg-line/60" />
      <div className="mt-4 h-4 w-2/3 rounded bg-line" />
      <div className="mt-2 h-3 w-full rounded bg-line/80" />
      <div className="mt-2 h-3 w-5/6 rounded bg-line/70" />
    </div>
  )
}

export function CourseGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      <span role="status" className="sr-only">
        Loading courses
      </span>
      {Array.from({ length: count }).map((_, index) => (
        <CourseCardSkeleton key={index} />
      ))}
    </>
  )
}

export function CoursePageSkeleton() {
  return (
    <div role="status" aria-label="Loading course">
      <div className="flex h-64 items-end bg-navy sm:h-80">
        <div className="mx-auto w-full max-w-7xl animate-pulse px-4 pb-8 sm:px-6">
          <div className="h-3 w-28 rounded-full bg-white/20" />
          <div className="mt-4 h-9 w-3/4 max-w-xl rounded-lg bg-white/20" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12">
        <LoadingSkeleton className="lg:col-span-8" lines={6} />
        <div className="panel h-56 animate-pulse rounded-3xl lg:col-span-4" />
      </div>
    </div>
  )
}

export function PageLoading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-3xl px-4 py-20">
      <LoadingSkeleton lines={5} />
    </div>
  )
}

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="panel mx-auto max-w-xl rounded-2xl px-6 py-12 text-center">
      <h2 className="text-lg font-bold text-ink">The courses could not be loaded</h2>
      <p className="mt-2 text-sm text-muted">Check your connection, then try again.</p>
      <Button className="mt-5" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
