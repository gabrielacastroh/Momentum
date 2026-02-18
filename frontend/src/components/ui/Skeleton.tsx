interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-surface-200 dark:bg-surface-700 ${className}`}
      aria-hidden
    />
  )
}
