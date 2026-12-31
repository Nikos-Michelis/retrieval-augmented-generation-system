import type { Document } from '@/common/api/documents'

/** A day in the user's own time zone, with the documents uploaded on it that have finished. */
export type Day = { date: string; ready: number; failed: number }

const dayKey = (date: Date): string => date.toDateString()

/** One entry for each of the last days, today included, also when nothing was uploaded on it. */
export function processingByDay(documents: Document[], dayCount: number): Day[] {
  const days = Array.from({ length: dayCount }, (_, index): Day => {
    const date = new Date()
    date.setDate(date.getDate() - (dayCount - 1 - index))
    return { date: dayKey(date), ready: 0, failed: 0 }
  })
  const byDate = new Map(days.map((day) => [day.date, day]))
  for (const { status, createdAt } of documents) {
    const day = byDate.get(dayKey(new Date(createdAt)))
    if (day && status === 'READY') day.ready++
    if (day && status === 'FAILED') day.failed++
  }
  return days
}
