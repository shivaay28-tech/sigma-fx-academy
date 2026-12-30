import type { Course } from '@/types'

const covers: Record<string, string> = {
  'cat-mcx-basics': '/images/cat-forex.jpg',
  'cat-markets': '/images/cat-markets.jpg',
  'cat-technical': '/images/cat-technical.jpg',
  'cat-fundamental': '/images/cat-fundamental.jpg',
  'cat-risk': '/images/cat-risk.jpg',
  'cat-psychology': '/images/cat-psychology.jpg',
  'cat-mt5': '/images/cat-mt5.jpg',
  'cat-ib': '/images/cat-ib.jpg',
}

/** Courses with their own picture in public/images/courses (drawn by scripts/course-covers.py). */
const coursePictures = new Set([
  'introduction-to-mcx',
  'mcx-gold-silver-crude-and-copper',
  'mcx-mini-and-micro-contracts',
  'mcx-orders-and-expiry',
  'options-on-mcx-futures',
  'nsc-and-mcx',
  'indian-markets-nse-cash-and-indices',
  'bullion-prices-in-india',
  'candlestick-patterns-for-commodities',
  'charts-for-mcx-commodities',
  'support-resistance-and-trend',
  'indicators-in-context',
  'what-moves-mcx-prices',
  'crude-oil-drivers',
  'gold-and-silver-drivers',
  'mcx-lots-margin-and-mark-to-market',
  'risk-management-fundamentals',
  'position-sizing',
  'gaps-price-limits-and-event-risk',
  'trading-psychology',
  'trading-journal-and-routine',
  'introduction-to-metatrader-5',
  'the-mcx-trading-screen',
  'order-types-and-validity',
  'commodity-participants',
  'hedging-basics-for-businesses',
])

export const media = {
  hero: '/images/hero-desk.jpg',
  study: '/images/study-briefing.jpg',
}

export function categoryCover(categoryId: string) {
  return covers[categoryId] ?? media.hero
}

/** Courses an admin adds later have no drawn picture yet, so they fall back to their category's photo. */
export function courseCover(course: Pick<Course, 'slug' | 'categoryId'>) {
  return coursePictures.has(course.slug) ? `/images/courses/${course.slug}.svg` : categoryCover(course.categoryId)
}
