import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, it, vi } from 'vitest'

const source = readFileSync('build/cache-worker.js', 'utf8')
const scope = 'https://example.org/portfolio/'
const file = 'assets/index-ABCD1234.js'
const request = new Request(scope + file)

function worker() {
  const handlers: Record<string, (event: object) => void> = {}
  const cache = { match: vi.fn().mockResolvedValue(undefined), put: vi.fn().mockResolvedValue(undefined), keys: vi.fn(), delete: vi.fn() }
  const fetch = vi.fn()
  runInNewContext(source, {
    files: [file], URL, fetch, caches: { open: async () => cache },
    self: {
      registration: { scope }, clients: { claim: vi.fn() },
      addEventListener(name: string, handler: (event: object) => void) { handlers[name] = handler },
    },
  })
  function dispatch(type: string, request?: Request) {
    const promises: Promise<unknown>[] = []
    const track = (promise: Promise<unknown>) => promises.push(promise)
    handlers[type]({ request, respondWith: track, waitUntil: track })
    return promises[0]
  }
  return { cache, fetch, dispatch }
}

it('leaves HTML, other sites, unversioned assets and form submissions to the network', () => {
  const { dispatch } = worker()
  for (const url of [scope, scope + 'favicon.svg', 'https://example.org/' + file, 'https://example.net/' + file]) {
    expect(dispatch('fetch', new Request(url))).toBeUndefined()
  }
  expect(dispatch('fetch', new Request(request, { method: 'POST' }))).toBeUndefined()
})

it('only stores valid responses and serves cached scripts without a second fetch', async () => {
  const { cache, fetch, dispatch } = worker()
  for (const response of [new Response('', { status: 404 }), new Response('bad', {
    headers: { 'Content-Type': 'application/octet-stream' },
  })]) {
    fetch.mockResolvedValueOnce(response)
    expect(await dispatch('fetch', request)).toBe(response)
  }
  expect(cache.put).not.toHaveBeenCalled()
  const script = new Response('ok', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } })
  fetch.mockResolvedValueOnce(script)
  expect(await dispatch('fetch', request)).toBe(script)
  expect(cache.put).toHaveBeenCalledOnce()
  cache.match.mockResolvedValueOnce(script)
  expect(await dispatch('fetch', request)).toBe(script)
  expect(fetch).toHaveBeenCalledTimes(3)
})

it('removes only obsolete files on activation', async () => {
  const { cache, dispatch } = worker()
  const obsolete = new Request(scope + 'assets/index-old.js')
  cache.keys.mockResolvedValue([obsolete, request])
  await dispatch('activate')
  expect(cache.delete).toHaveBeenCalledExactlyOnceWith(obsolete)
})
