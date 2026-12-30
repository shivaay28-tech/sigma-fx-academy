import type { Course, Difficulty } from '@/types'

export const learningStages = [
  {
    title: 'Foundations',
    text: 'How MCX is organised, how gold, silver and crude are quoted, and how orders and expiry work.',
    slugs: ['introduction-to-mcx', 'mcx-gold-silver-crude-and-copper', 'mcx-mini-and-micro-contracts', 'mcx-orders-and-expiry', 'nsc-and-mcx', 'indian-markets-nse-cash-and-indices'],
  },
  {
    title: 'Contract maths and the screen',
    text: 'Lot size, margin, mark-to-market, and reading a trading screen.',
    slugs: ['mcx-lots-margin-and-mark-to-market', 'the-mcx-trading-screen', 'order-types-and-validity', 'position-sizing', 'options-on-mcx-futures', 'introduction-to-metatrader-5'],
  },
  {
    title: 'Analysis',
    text: 'Reading charts and the news that moves prices, as context rather than a forecast.',
    slugs: ['charts-for-mcx-commodities', 'candlestick-patterns-for-commodities', 'support-resistance-and-trend', 'indicators-in-context', 'what-moves-mcx-prices', 'crude-oil-drivers', 'gold-and-silver-drivers', 'bullion-prices-in-india'],
  },
  {
    title: 'Risk and conduct',
    text: 'Protecting capital, managing emotions, and how professionals explain risk.',
    slugs: ['risk-management-fundamentals', 'gaps-price-limits-and-event-risk', 'trading-psychology', 'trading-journal-and-routine', 'commodity-participants', 'hedging-basics-for-businesses'],
  },
]

const pathOrder = new Map(learningStages.flatMap((stage) => stage.slugs).map((slug, index) => [slug, index]))
const levelOrder: Record<Difficulty, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 }

/** Beginner courses first, and Learning Path order within each level. Courses outside the path go last in their level. */
export function sortForLearners(courses: Course[]) {
  const position = (course: Course) => pathOrder.get(course.slug) ?? pathOrder.size
  return [...courses].sort(
    (a, b) => levelOrder[a.difficulty] - levelOrder[b.difficulty] || position(a) - position(b) || a.title.localeCompare(b.title),
  )
}
