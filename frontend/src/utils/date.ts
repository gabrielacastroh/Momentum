export function format(dateStr: string, style: 'short' | 'date' = 'date'): string {
  const d = new Date(dateStr)
  if (style === 'short') {
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }
  return d.toLocaleDateString()
}
