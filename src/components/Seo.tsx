import { useEffect } from 'react'
import { APP_NAME } from '@/utils/constants'

export function Seo({ title, description, noindex = false }: { title: string; description: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', description)
  }, [title, description])

  useEffect(() => {
    if (!noindex) return
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.append(robots)
    return () => robots.remove()
  }, [noindex])

  return null
}
