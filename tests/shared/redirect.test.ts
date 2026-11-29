import { describe, expect, it } from 'vitest'
import { safeRedirectPath } from '#shared/utils/redirect'

describe('safeRedirectPath', () => {
  it('keeps same-site paths with their query', () => {
    expect(safeRedirectPath('/join?token=abc', '/')).toBe('/join?token=abc')
  })

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '', undefined, 42, ['/a']])(
    'falls back for %j',
    (value) => {
      expect(safeRedirectPath(value, '/')).toBe('/')
    },
  )
})
