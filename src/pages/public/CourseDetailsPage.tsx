import { LessonList } from '@/components/course/LessonList'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/Button'
import { CoursePageSkeleton, LoadFailed } from '@/components/ui/LoadingSkeleton'
import { DifficultyBadge } from '@/components/ui/DifficultyBadge'
import { Disclaimer } from '@/components/ui/Disclaimer'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useAcademy } from '@/context/AcademyContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { categories } from '@/data/categories'
import { courseLabel } from '@/data/courseLabels'
import { courseCover } from '@/data/media'
import { catalogService } from '@/services/catalog'
import { progressService } from '@/services/progress'
import type { LoginState } from '@/types'
import { APP_NAME } from '@/utils/constants'
import { formatMinutes } from '@/utils/format'
import { getCourseDuration, getCourseLessons, getLessonCount } from '@/utils/course'
import { Bookmark, Clock, GraduationCap, PlayCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

export function CourseDetailsPage() {
  const { slug } = useParams()
  const course = catalogService.getCourse(slug ?? '')
  const { user } = useAuth()
  const { enroll, isEnrolled, isSaved, toggleSaved, courseProgress, refresh, status, retry } = useAcademy()
  const { push } = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  if (!course) {
    if (status === 'loading') return <CoursePageSkeleton />
    if (status === 'error') {
      return (
        <div className="px-4 py-20">
          <LoadFailed onRetry={retry} />
        </div>
      )
    }
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <Seo title="Course not found" description={`That ${APP_NAME} course does not exist.`} noindex />
        <p className="text-xs font-bold tracking-[0.2em] text-accent uppercase">404</p>
        <h1 className="mt-3 text-3xl font-bold text-ink">Course not found</h1>
        <p className="mt-3 text-sm text-muted">The link may be wrong, or the course may have been removed.</p>
        <Link to="/courses" className="mt-6 inline-flex h-11 items-center rounded-xl bg-baazex px-5 text-sm font-semibold text-on-button hover:bg-baazex-600">
          See all courses
        </Link>
      </div>
    )
  }

  const currentCourse = course
  const label = courseLabel(currentCourse)
  const category = categories.find((item) => item.id === currentCourse.categoryId)
  const enrolled = isEnrolled(currentCourse.id)
  const progress = courseProgress(currentCourse.id)
  const lessons = getCourseLessons(currentCourse)
  const firstLesson = lessons[0]
  const completedIds = user ? progressService.completedLessonIds(user.id, currentCourse.id) : []

  async function onEnroll() {
    if (!user) {
      navigate('/register', { state: { from: `/courses/${currentCourse.slug}` } })
      return
    }
    setLoading(true)
    try {
      await enroll(currentCourse.id)
      push('success', 'You are enrolled', 'Your progress is saved to your account.')
      refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Seo title={course.title} description={course.description} />
      <section className="relative isolate h-64 overflow-hidden bg-navy sm:h-80">
        <img src={courseCover(course)} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover lg:w-3/5" />
        <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/55 to-navy/10 lg:bg-linear-to-r lg:from-navy lg:from-40% lg:via-navy/40 lg:via-55% lg:to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 sm:px-6">
          <p className="text-xs font-bold tracking-[0.16em] text-bright uppercase">{category?.name}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold text-white sm:text-5xl lg:max-w-2xl">{course.title}</h1>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-base text-muted">{course.description}</p>
          {label.note ? (
            <div className="mt-5 rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-relaxed text-ink">
              {label.audience ? <p className="font-semibold">{label.audience}</p> : null}
              <p className="text-muted">{label.note}</p>
            </div>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
            <DifficultyBadge level={course.difficulty} />
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" /> {formatMinutes(getCourseDuration(course))}
            </span>
            <span className="inline-flex items-center gap-1">
              <PlayCircle className="h-4 w-4" /> {getLessonCount(course)} lessons
            </span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-4 w-4" /> {course.instructor}
            </span>
          </div>

          {enrolled ? (
            <div className="mt-6 rounded-2xl panel p-4">
              <ProgressBar value={progress.percent} label="Your progress" />
            </div>
          ) : null}

          <section className="mt-10">
            <h2 className="text-xl font-bold text-ink">Course objectives</h2>
            <ul className="mt-4 space-y-2">
              {course.objectives.map((objective) => (
                <li key={objective} className="panel rounded-xl px-4 py-3 text-sm text-ink">
                  {objective}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold text-ink">Lessons and modules</h2>
            <div className="mt-4">
              <LessonList course={course} completedIds={completedIds} enrolled={enrolled} />
            </div>
          </section>

          <div className="mt-8 rounded-2xl panel p-5">
            <Disclaimer />
          </div>
        </div>

        <aside className="lg:col-span-4 lg:self-start lg:sticky lg:top-24">
          <div className="rounded-3xl panel p-6 shadow-card">
            <p className="text-sm font-semibold text-muted">{enrolled ? 'You are enrolled' : 'This course is free'}</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{enrolled ? 'Keep going' : 'Free enrolment'}</p>
            <p className="mt-2 text-sm text-muted">
              {user
                ? 'Your lesson progress, notes and quiz results are saved to your account.'
                : 'Create a free account to enrol. Your progress, notes and quiz results are saved as you learn, and you earn a certificate when you finish.'}
            </p>
            <div className="mt-5 space-y-2">
              {enrolled && firstLesson ? (
                <Button className="w-full" onClick={() => navigate(`/learn/${course.slug}/${firstLesson.slug}`)}>
                  Continue learning
                </Button>
              ) : (
                <Button className="w-full" loading={loading} onClick={onEnroll}>
                  {user ? 'Enrol in this course' : 'Create Free Account to Enrol'}
                </Button>
              )}
              <Button
                className="w-full"
                variant="secondary"
                icon={<Bookmark className="h-4 w-4" />}
                onClick={() => {
                  if (!user) {
                    const state: LoginState = { from: `/courses/${course.slug}`, message: 'Log in to save this course.' }
                    navigate('/login', { state })
                    return
                  }
                  const currentlySaved = isSaved(course.id)
                  toggleSaved(course.id)
                  push('info', currentlySaved ? 'Removed from saved' : 'Saved for later')
                }}
              >
                {!user ? 'Log in to save this course' : isSaved(course.id) ? 'Saved' : 'Save course'}
              </Button>
            </div>
            {enrolled ? (
              <Link to={`/quiz/${course.slug}/${course.quizId}`} className="mt-4 block text-center text-sm font-semibold text-accent">
                Open course quiz
              </Link>
            ) : null}
            {!user ? (
              <p className="mt-4 text-center text-sm text-muted">
                Already have an account?{' '}
                <Link to="/login" state={{ from: `/courses/${course.slug}` }} className="inline-flex min-h-11 items-center font-semibold text-accent">
                  Log in
                </Link>
              </p>
            ) : null}
          </div>
        </aside>
      </div>
      <div className="sticky bottom-0 z-30 border-t border-white/10 bg-navy px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-float lg:hidden">
        {enrolled && firstLesson ? (
          <Button className="w-full" onClick={() => navigate(`/learn/${course.slug}/${firstLesson.slug}`)}>
            Continue learning
          </Button>
        ) : (
          <Button className="w-full" loading={loading} onClick={onEnroll}>
            Enrol free
          </Button>
        )}
      </div>
    </div>
  )
}
