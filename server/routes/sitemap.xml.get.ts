import { ROUTES } from '#shared/constants/routes'
import { siteOrigin } from '#shared/seo/site-url'

export default defineEventHandler((event) => {
  const origin = siteOrigin(process.env.APP_URL)
  if (!origin) throw createError({ statusCode: 503, statusMessage: 'Site URL is unavailable' })

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}${ROUTES.landing}</loc></url></urlset>\n`
})
