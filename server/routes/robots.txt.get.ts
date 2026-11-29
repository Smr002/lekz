import { siteOrigin } from '#shared/seo/site-url'

export default defineEventHandler((event) => {
  const origin = siteOrigin(process.env.APP_URL)
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const rules = 'User-agent: *\nAllow: /\n'
  return origin ? `${rules}\nSitemap: ${origin}/sitemap.xml\n` : rules
})
