/**
 * Sigma FX only. Brings the MongoDB catalogue in line with what the site shows: adds the built-in courses
 * and quizzes that are missing and replaces rows that still carry the original forex content.
 * Run once right after the final copy at switch-over (the admin pages also do it on every admin visit):
 *
 *   npx tsx --tsconfig tsconfig.app.json --env-file <file outside the project> scripts/sigma-catalog-seed.mts
 */
import { categories } from '../src/data/categories'
import { seedCourses } from '../src/data/courses'
import { seedQuizzes } from '../src/data/quizzes'
import { applyCatalogSeed } from '../server/data/catalog.js'
import { closeMongo } from '../server/db/mongo.js'

const result = await applyCatalogSeed({ categories, courses: seedCourses, quizzes: seedQuizzes } as Record<string, unknown>)
console.log(`Catalogue: ${result.added} added, ${result.replaced} replaced.`)
await closeMongo()
