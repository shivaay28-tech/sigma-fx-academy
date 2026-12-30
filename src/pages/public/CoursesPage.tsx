import { CourseCard } from '@/components/course/CourseCard'
import { SearchAndFilters } from '@/components/course/SearchAndFilters'
import { Seo } from '@/components/Seo'
import { PhotoBanner } from '@/components/ui/PhotoBanner'
import { sortForLearners } from '@/data/learningPath'
import { media } from '@/data/media'
import { Button } from '@/components/ui/Button'
import { CourseGridSkeleton, LoadFailed } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAcademy } from '@/context/AcademyContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import type { Difficulty } from '@/types'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '@/utils/constants'

export function CoursesPage() {
  const { courses, status, retry, enrollMany, isEnrolled } = useAcademy()
  const { user } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All')
  const [selected, setSelected] = useState<string[]>([])
  const [enrolling, setEnrolling] = useState(false)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return sortForLearners(courses).filter((course) => {
      const matchesQuery =
        !needle ||
        course.title.toLowerCase().includes(needle) ||
        course.subtitle.toLowerCase().includes(needle) ||
        course.description.toLowerCase().includes(needle)
      const matchesCategory = categoryId === 'all' || course.categoryId === categoryId
      const matchesDifficulty = difficulty === 'All' || course.difficulty === difficulty
      return matchesQuery && matchesCategory && matchesDifficulty && course.status === 'published'
    })
  }, [courses, query, categoryId, difficulty])

  async function enrolSelected() {
    if (!user) {
      navigate('/register', { state: { from: '/courses' } })
      return
    }
    const ids = selected.filter((id) => !isEnrolled(id))
    if (!ids.length) {
      push('info', 'Those courses are already on your list')
      return
    }
    setEnrolling(true)
    try {
      const added = await enrollMany(ids)
      push('success', added === 1 ? '1 course added' : `${added} courses added`, 'Open any of them from your dashboard or My courses.')
      setSelected([])
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <div>
      <Seo title="Courses" description={`Browse ${APP_NAME} courses on MCX commodities, the spot market, charts, margin, and expiry.`} />
      <PhotoBanner
        image={media.hero}
        alt="Trading desk used as the course catalogue cover"
        eyebrow="Catalogue"
        title="Course listing"
        text="Select more than one course and enrol together. After that, continue any of them from this catalogue, your dashboard, or a lesson link."
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div>
        <SearchAndFilters
          query={query}
          onQuery={setQuery}
          categoryId={categoryId}
          onCategory={setCategoryId}
          difficulty={difficulty}
          onDifficulty={setDifficulty}
          courses={courses}
        />
      </div>
      {status === 'error' ? (
        <div className="mt-8">
          <LoadFailed onRetry={retry} />
        </div>
      ) : status === 'loading' ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <CourseGridSkeleton />
        </div>
      ) : filtered.length ? (
        <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              selected={selected.includes(course.id)}
              onToggle={
                isEnrolled(course.id)
                  ? undefined
                  : () =>
                      setSelected((current) =>
                        current.includes(course.id) ? current.filter((id) => id !== course.id) : [...current, course.id],
                      )
              }
            />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={Search}
            title={query.trim() ? `Nothing found for “${query.trim()}”` : 'No courses match these filters'}
            description={
              query.trim()
                ? 'Try another word, or browse the full catalogue.'
                : 'Try another category or level, or browse the full catalogue.'
            }
            action={
              <Button
                size="sm"
                onClick={() => {
                  setQuery('')
                  setCategoryId('all')
                  setDifficulty('All')
                }}
              >
                Show all courses
              </Button>
            }
          />
        </div>
      )}
      </div>
      {selected.length ? (
        // Sticky rather than fixed: it follows the list, then rests above the footer instead of covering it.
        <div className="sticky bottom-0 z-30 border-t border-white/10 bg-navy pb-[env(safe-area-inset-bottom)] text-white shadow-float">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button type="button" className="h-11 px-2 text-sm font-semibold text-mist hover:text-white" onClick={() => setSelected([])}>
              Clear
            </button>
            <Button loading={enrolling} onClick={() => void enrolSelected()}>
              Enrol in {selected.length} {selected.length === 1 ? 'course' : 'courses'}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
