import { cn } from '@/utils/cn'
import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Course, Difficulty } from '@/types'
import { categories } from '@/data/categories'

export function SearchAndFilters({
  query,
  onQuery,
  categoryId,
  onCategory,
  difficulty,
  onDifficulty,
  courses,
}: {
  query: string
  onQuery: (value: string) => void
  categoryId: string
  onCategory: (value: string) => void
  difficulty: Difficulty | 'All'
  onDifficulty: (value: Difficulty | 'All') => void
  /** When given, categories and levels without published courses are hidden. */
  courses?: Course[]
}) {
  const published = courses?.filter((course) => course.status === 'published')
  const difficulties: Array<Difficulty | 'All'> = (['All', 'Beginner', 'Intermediate', 'Advanced'] as const).filter(
    (level) => level === 'All' || !published || published.some((course) => course.difficulty === level),
  )
  const visibleCategories = categories.filter(
    (category) => !published || published.some((course) => course.categoryId === category.id),
  )

  return (
    <div className="panel rounded-2xl p-4">
      <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-white/5 px-3">
        <Search className="h-4 w-4 shrink-0 text-muted" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search courses, topics, or platforms"
          className="h-full w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          aria-label="Search courses"
        />
      </label>
      <ScrollRow label="Category" itemCount={visibleCategories.length}>
        <FilterChip active={categoryId === 'all'} onClick={() => onCategory('all')}>
          All categories
        </FilterChip>
        {visibleCategories.map((category) => (
          <FilterChip key={category.id} active={categoryId === category.id} onClick={() => onCategory(category.id)}>
            {category.name}
          </FilterChip>
        ))}
      </ScrollRow>
      <div role="group" aria-label="Level" className="mt-2 flex flex-wrap gap-x-1 border-t border-line pt-2 sm:gap-2 sm:pt-3">
        {difficulties.map((level) => (
          <FilterChip key={level} active={difficulty === level} onClick={() => onDifficulty(level)}>
            {level === 'All' ? 'All levels' : level}
          </FilterChip>
        ))}
      </div>
    </div>
  )
}

/** One swipeable line on phones, faded at the edge while more is hidden. Wraps onto more lines from `sm` up. */
function ScrollRow({ label, itemCount, children }: { label: string; itemCount: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const update = () => setMore(node.scrollLeft + node.clientWidth < node.scrollWidth - 4)
    update()
    node.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      node.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [itemCount])

  return (
    <div className="relative mt-2 sm:mt-3">
      <div ref={ref} role="group" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto sm:flex-wrap sm:gap-2">
        {children}
      </div>
      {more ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 flex w-16 items-center justify-end bg-linear-to-l from-white via-white/85 to-transparent text-lg font-bold text-accent"
        >
          ›
        </span>
      ) : null}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'h-11 shrink-0 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition sm:h-9',
        active ? 'bg-baazex text-on-button' : 'text-muted hover:bg-baazex/8 hover:text-ink sm:border sm:border-line',
      )}
    >
      {children}
    </button>
  )
}
