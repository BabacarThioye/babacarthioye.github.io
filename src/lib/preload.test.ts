import { afterEach, expect, it, vi } from 'vitest'
import { preload } from './preload'

afterEach(() => vi.unstubAllGlobals())

it('skips speculative downloads when offline, on 2G or saving data', () => {
  const load = vi.fn().mockResolvedValue(undefined)
  for (const navigator of [
    { onLine: false }, { connection: { saveData: true } }, { connection: { effectiveType: 'slow-2g' } },
  ]) {
    vi.stubGlobal('navigator', navigator)
    preload(load)
  }
  expect(load).not.toHaveBeenCalled()
  vi.stubGlobal('navigator', {})
  preload(load)
  expect(load).toHaveBeenCalledOnce()
})
