/** Only same-site paths are accepted, so a crafted ?redirect= can never send users elsewhere. */
export function safeRedirectPath(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const isLocalPath = value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')
  return isLocalPath ? value : fallback
}
