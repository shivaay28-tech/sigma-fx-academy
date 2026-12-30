import { DifficultyBadge } from '@/components/ui/DifficultyBadge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useAcademy } from '@/context/AcademyContext'
import { useAuth } from '@/context/AuthContext'
import { categories } from '@/data/categories'
import { courseLabel, isPopular } from '@/data/courseLabels'
import { courseCover } from '@/data/media'
import { progressService } from '@/services/progress'
import type { Course } from '@/types'
import { cn } from '@/utils/cn'
import { getCourseDuration, getCourseLessons, getLessonCount } from '@/utils/course'
import { formatMinutes } from '@/utils/format'
import { Check, Clock, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

/** On phones the picture sits beside the text, so a long list stays short. From `sm` up it is a full card. */
export function CourseCard({
  course,
  selected = false,
  onToggle,
}: {
  course: Course
  selected?: boolean
  onToggle?: () => void
}) {
  const { user } = useAuth()
  const { isEnrolled, courseProgress } = useAcademy()
  const category = categories.find((item) => item.id === course.categoryId)
  const enrolled = isEnrolled(course.id)
  const progress = courseProgress(course.id)
  const lessons = getCourseLessons(course)
  const completedIds = user ? progressService.completedLessonIds(user.id, course.id) : []
  const nextLesson = lessons.find((lesson) => !completedIds.includes(lesson.id)) ?? lessons[0]
  const openPath = enrolled && nextLesson ? `/learn/${course.slug}/${nextLesson.slug}` : `/courses/${course.slug}`
  const selectable = Boolean(onToggle) && !enrolled
  const { audience } = courseLabel(course)

  return (
    <article className="group panel flex h-full overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:shadow-float sm:flex-col">
      <div className="relative w-28 shrink-0 overflow-hidden sm:h-40 sm:w-auto">
        <img
          src={courseCover(course)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 hidden bg-linear-to-t from-navy/80 via-navy/10 to-transparent sm:block" />
        {selectable ? (
          <button
            type="button"
            aria-pressed={selected}
            aria-label={selected ? `Remove ${course.title} from selection` : `Select ${course.title}`}
            onClick={onToggle}
            className="absolute top-0 left-0 grid h-12 w-12 place-items-center sm:top-auto sm:bottom-1 sm:left-1.5"
          >
            <span
              className={cn(
                'grid h-7 w-7 place-items-center rounded-lg border',
                selected ? 'border-white bg-white text-navy' : 'border-white/70 bg-navy/40 text-transparent',
              )}
            >
              <Check className="h-4 w-4" />
            </span>
          </button>
        ) : null}
        <div className={cn('absolute right-4 bottom-3 hidden items-center justify-between sm:flex', selectable ? 'left-13' : 'left-4')}>
          <DifficultyBadge level={course.difficulty} />
          {isPopular(course) ? <PopularBadge /> : null}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 pb-1 sm:p-5">
        <p className="text-xs font-bold tracking-[0.12em] text-accent uppercase sm:tracking-[0.16em]">{category?.name}</p>
        <h3 className="mt-1 text-base font-bold text-ink group-hover:text-accent">{course.title}</h3>
        {audience ? <p className="mt-1 text-xs font-semibold text-muted">{audience}</p> : null}
        <p className="mt-2 line-clamp-2 hidden text-sm text-muted sm:[display:-webkit-box]">{course.subtitle}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted sm:mt-4">
          <span className="sm:hidden">{course.difficulty}</span>
          <span className="inline-flex items-center gap-1">
            <PlayCircle className="h-3.5 w-3.5" />
            {getLessonCount(course)} lessons
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatMinutes(getCourseDuration(course))}
          </span>
        </div>
        {enrolled ? (
          <div className="mt-3 sm:mt-4">
            <ProgressBar value={progress.percent} size="sm" label="Progress" />
          </div>
        ) : null}
        <div className="flex-1" />
        <Link
          to={openPath}
          aria-label={`${enrolled ? 'Continue' : 'View'} ${course.title}`}
          className="inline-flex h-11 items-center text-sm font-semibold text-accent sm:mt-5 sm:justify-center sm:rounded-xl sm:bg-navy sm:text-white sm:transition sm:hover:bg-baazex sm:hover:text-on-button"
        >
          {enrolled ? 'Continue' : 'View Course'}
        </Link>
      </div>
    </article>
  )
}

function PopularBadge() {
  return <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-navy">Popular</span>
}
