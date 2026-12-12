import { seedCourses } from '@/data/courses'
import { categories } from '@/data/categories'
import { seedQuizzes } from '@/data/quizzes'
import { authService } from '@/services/auth'
import { isMongoDataEnabled, isSupabaseEnabled } from '@/services/backend'
import { dataRequest } from '@/services/dataApi'
import { courseToRow, mapCourse, mapQuiz, quizToRow } from '@/services/mappers'
import { getSupabase } from '@/services/supabase'
import type { Course, Quiz } from '@/types'
import { APP_NAME, CATALOG_SEED_VERSION, STORAGE_KEYS } from '@/utils/constants'
import { uid } from '@/utils/format'
import { readJson, writeJson } from '@/services/storage'

function catalogIsCurrent() {
  return readJson<number>(STORAGE_KEYS.catalogVersion, 0) >= CATALOG_SEED_VERSION
}

const reseeded = { courses: false, quizzes: false }

function noteReseed(kind: 'courses' | 'quizzes') {
  reseeded[kind] = true
  if (reseeded.courses && reseeded.quizzes) writeJson(STORAGE_KEYS.catalogVersion, CATALOG_SEED_VERSION)
}

function loadCourses() {
  const stored = readJson<Course[] | null>(STORAGE_KEYS.catalog, null)
  if (!stored || !stored.length || !catalogIsCurrent()) {
    const seedIds = new Set(seedCourses.map((course) => course.id))
    const custom = (stored ?? []).filter((course) => !seedIds.has(course.id))
    const next = [...seedCourses, ...custom]
    writeJson(STORAGE_KEYS.catalog, next)
    noteReseed('courses')
    return next
  }
  const missing = seedCourses.filter((seed) => !stored.some((course) => course.id === seed.id))
  if (!missing.length) return stored
  const next = [...stored, ...missing]
  writeJson(STORAGE_KEYS.catalog, next)
  return next
}

function loadQuizzes() {
  const stored = readJson<Quiz[] | null>(STORAGE_KEYS.quizzes, null)
  if (!stored || !stored.length || !catalogIsCurrent()) {
    const seedIds = new Set(seedQuizzes.map((quiz) => quiz.id))
    const custom = (stored ?? []).filter((quiz) => !seedIds.has(quiz.id))
    const next = [...seedQuizzes, ...custom]
    writeJson(STORAGE_KEYS.quizzes, next)
    noteReseed('quizzes')
    return next
  }
  const missing = seedQuizzes.filter((seed) => !stored.some((quiz) => quiz.id === seed.id))
  if (!missing.length) return stored
  const next = [...stored, ...missing]
  writeJson(STORAGE_KEYS.quizzes, next)
  return next
}

let courseCache: Course[] = []
let quizCache: Quiz[] = []
let hydrated = false

function asRow(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function stillSaysMsc(value: unknown) {
  const text = JSON.stringify(value)
  return text.includes('MSC') || text.includes('msc-')
}

// The Sigma database was first seeded with the original forex catalogue under the same ids.
// Rows that still carry that content are replaced by the current MCX seed.
const LEGACY_MARKERS = ['Forex Trading', 'EUR/USD', 'MetaTrader', 'Currency Pair', 'currency pair', 'Pips, Lots', 'Introducing Broker Fundamentals', 'Understanding Financial Markets', '"How Buy and Sell Orders Work"', '"Technical Analysis Essentials"', '"Risk Management Fundamentals"', '"Fundamental Market Analysis"']
const knownCategories = new Set(categories.map((item) => item.id))

function isLegacyRow(remote: unknown, seed: unknown) {
  const remoteText = JSON.stringify(remote)
  const seedText = JSON.stringify(seed)
  if (LEGACY_MARKERS.some((marker) => remoteText.includes(marker) && !seedText.includes(marker))) return true
  const categoryId = (remote as { categoryId?: string }).categoryId
  return typeof categoryId === 'string' && !knownCategories.has(categoryId)
}

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'] as const

function normalizeCourse(course: Course): Course {
  const level = DIFFICULTIES.find((item) => item.toLowerCase() === String(course.difficulty).trim().toLowerCase())
  return level && level !== course.difficulty ? { ...course, difficulty: level } : course
}

function preferCurrentSeed<T extends { id: string }>(remote: T[], seed: T[]) {
  const byId = new Map(seed.map((item) => [item.id, item]))
  const merged = remote.map((item) => {
    const current = byId.get(item.id)
    return current && (stillSaysMsc(item) || isLegacyRow(item, current)) ? current : item
  })
  const seen = new Set(remote.map((item) => item.id))
  for (const item of seed) {
    if (!seen.has(item.id)) merged.push(item)
  }
  return merged
}

async function fetchCatalogFromApi() {
  let catalog = await dataRequest<{ courses: Course[]; quizzes: Quiz[] }>('GET', 'catalog')
  // Sigma: the server adds missing built-in courses and replaces old forex rows (what ensure_catalog_seed did).
  // Only an admin may change the catalogue; visitors see the same merge on screen until then.
  const role = authService.current()?.role
  if (role === 'admin') {
    await dataRequest('POST', 'catalog/seed', { body: { categories, courses: seedCourses, quizzes: seedQuizzes } })
    catalog = await dataRequest<{ courses: Course[]; quizzes: Quiz[] }>('GET', 'catalog')
  }
  courseCache = preferCurrentSeed(catalog.courses.map(normalizeCourse), seedCourses)
  quizCache = preferCurrentSeed(catalog.quizzes, seedQuizzes)
  hydrated = true
}

async function fetchCatalog() {
  if (isMongoDataEnabled()) return fetchCatalogFromApi()
  const sb = getSupabase()
  await sb.rpc('ensure_catalog_seed', {
    payload: {
      categories,
      courses: seedCourses,
      quizzes: seedQuizzes,
    },
  })
  const [{ data: courseRows }, { data: quizRows }] = await Promise.all([
    sb.from('courses').select('*').order('title'),
    sb.from('quizzes').select('*'),
  ])
  courseCache = preferCurrentSeed((courseRows ?? []).map((row) => normalizeCourse(mapCourse(asRow(row)))), seedCourses)
  quizCache = preferCurrentSeed((quizRows ?? []).map((row) => mapQuiz(asRow(row))), seedQuizzes)
  hydrated = true
}

export const catalogService = {
  async refresh() {
    if (!isSupabaseEnabled()) {
      courseCache = loadCourses()
      quizCache = loadQuizzes()
      hydrated = true
      return
    }
    await fetchCatalog()
  },

  listCourses() {
    if (!hydrated && !isSupabaseEnabled()) {
      courseCache = loadCourses()
      hydrated = true
    }
    return courseCache
  },

  getCourse(idOrSlug: string) {
    return this.listCourses().find((course) => course.id === idOrSlug || course.slug === idOrSlug)
  },

  listQuizzes() {
    if (!hydrated && !isSupabaseEnabled()) {
      quizCache = loadQuizzes()
      hydrated = true
    }
    return quizCache
  },

  getQuiz(id: string) {
    return this.listQuizzes().find((quiz) => quiz.id === id)
  },

  getQuizForCourse(courseId: string) {
    return this.listQuizzes().find((quiz) => quiz.courseId === courseId)
  },

  async saveCourse(input: Course) {
    if (!isSupabaseEnabled()) {
      const courses = loadCourses()
      const index = courses.findIndex((course) => course.id === input.id)
      const next = [...courses]
      if (index >= 0) next[index] = input
      else next.unshift(input)
      writeJson(STORAGE_KEYS.catalog, next)
      courseCache = next
      return input
    }
    if (isMongoDataEnabled()) {
      await dataRequest('PUT', 'courses', { body: input })
    } else {
      const sb = getSupabase()
      const { error } = await sb.from('courses').upsert(courseToRow(input))
      if (error) throw new Error(error.message)
    }
    const index = courseCache.findIndex((course) => course.id === input.id)
    if (index >= 0) courseCache[index] = input
    else courseCache = [input, ...courseCache]
    return input
  },

  async deleteCourse(id: string) {
    if (!isSupabaseEnabled()) {
      const next = loadCourses().filter((course) => course.id !== id)
      writeJson(STORAGE_KEYS.catalog, next)
      courseCache = next
      return
    }
    if (isMongoDataEnabled()) {
      await dataRequest('DELETE', 'courses', { query: { id } })
    } else {
      const sb = getSupabase()
      const { error: quizError } = await sb.from('quizzes').delete().eq('course_id', id)
      if (quizError) throw new Error(quizError.message)
      const { error } = await sb.from('courses').delete().eq('id', id)
      if (error) throw new Error(error.message)
    }
    courseCache = courseCache.filter((course) => course.id !== id)
    quizCache = quizCache.filter((quiz) => quiz.courseId !== id)
  },

  async saveQuiz(input: Quiz) {
    if (!isSupabaseEnabled()) {
      const quizzes = loadQuizzes()
      const index = quizzes.findIndex((quiz) => quiz.id === input.id)
      const next = [...quizzes]
      if (index >= 0) next[index] = input
      else next.unshift(input)
      writeJson(STORAGE_KEYS.quizzes, next)
      quizCache = next
      return input
    }
    if (isMongoDataEnabled()) {
      await dataRequest('PUT', 'quizzes', { body: input })
    } else {
      const sb = getSupabase()
      const { error } = await sb.from('quizzes').upsert(quizToRow(input))
      if (error) throw new Error(error.message)
    }
    const index = quizCache.findIndex((quiz) => quiz.id === input.id)
    if (index >= 0) quizCache[index] = input
    else quizCache = [input, ...quizCache]
    return input
  },

  createEmptyCourse(): Course {
    const id = uid('course')
    return {
      id,
      slug: `new-course-${id.slice(-6)}`,
      title: 'Untitled course',
      subtitle: 'Add a short summary for learners.',
      description: 'Describe what this educational course covers.',
      categoryId: 'cat-mcx-basics',
      difficulty: 'Beginner',
      durationHours: 1,
      objectives: ['Describe a core market concept'],
      instructor: APP_NAME,
      status: 'draft',
      popular: false,
      featured: false,
      quizId: uid('quiz'),
      modules: [
        {
          id: uid('mod'),
          title: 'Module 1',
          order: 1,
          lessons: [
            {
              id: uid('lesson'),
              slug: 'new-lesson',
              title: 'New lesson',
              durationMinutes: 10,
              order: 1,
              summary: 'Write a one-sentence summary.',
              content: ['Add lesson content here.'],
              resourceName: 'Lesson notes (PDF)',
            },
          ],
        },
      ],
    }
  },
}
