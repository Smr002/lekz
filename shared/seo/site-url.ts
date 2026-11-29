export function siteOrigin(appUrl: string | undefined): string | undefined {
  if (!appUrl) return undefined

  try {
    const url = new URL(appUrl)
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.origin
  } catch {
    return undefined
  }
  return undefined
}
