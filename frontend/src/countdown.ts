// The scrapbook ends at midnight on August 1 in the viewer's local time.
export function countdown(now: Date) {
  const end = new Date(2028, 7, 1)
  const remaining = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 1000))
  if (remaining <= 86400) {
    return {
      finished: remaining === 0,
      values: [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60],
      units: ['Hour', 'Minute', 'Second'],
    }
  }

  // Count whole calendar months backwards from the deadline. Measure the
  // partial month in local calendar days to account for daylight saving.
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  if (first < now) first.setMonth(first.getMonth() + 1)
  const months = 12 * (end.getFullYear() - first.getFullYear()) + end.getMonth() - first.getMonth()
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (midnight < now) midnight.setDate(midnight.getDate() + 1)
  const days = Math.round((+first - +midnight) / 86400000)
  return {
    finished: false,
    values: [months, days, Math.floor((+midnight - +now) / 3600000)],
    units: ['Month', 'Day', 'Hour'],
  }
}
