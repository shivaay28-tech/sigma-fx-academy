import type { Course } from '@/types'

/** The only courses that carry the "Popular" badge. Keep this to three or four, or the badge means nothing. */
const popular = new Set([
  'introduction-to-mcx',
  'mcx-gold-silver-crude-and-copper',
  'candlestick-patterns-for-commodities',
  'position-sizing',
])

export function isPopular(course: Course) {
  return popular.has(course.slug)
}

interface CourseLabel {
  /** Short tag on the card and course page. */
  audience?: string
  /** Explanation at the top of the course page. */
  note?: string
}

const labels: Record<string, CourseLabel> = {
  'introduction-to-metatrader-5': {
    note: 'MetaTrader 5 is a general platform offered by many brokers. It is not MCX software, and this course does not teach the MCX contract itself. What carries over is how to read quotes, charts, an order ticket and account history. Check which platform your own broker provides for MCX.',
  },
  'commodity-participants': {
    audience: 'For introducing partners',
    note: 'This course is written for introducing partners and others who explain MCX to clients. Students are welcome to take it, but it is not needed to complete the learning path.',
  },
}

export function courseLabel(course: Course): CourseLabel {
  return labels[course.slug] ?? {}
}
