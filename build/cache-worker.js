// The build supplies only versioned Vite outputs. Never intercept pages or API requests.
const scope = self.registration.scope
const assets = new Set(files.map(file => new URL(file, scope).href))
const cacheName = 'portfolio-assets:' + scope
const types = {
  js: /^(text|application)\/javascript\b/i,
  css: /^text\/css\b/i,
  woff2: /^font\/woff2\b/i,
  webp: /^image\/webp\b/i,
  jpg: /^image\/jpeg\b/i,
  jpeg: /^image\/jpeg\b/i,
  avif: /^image\/avif\b/i,
  png: /^image\/png\b/i,
  svg: /^image\/svg\+xml\b/i,
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    const obsolete = (await cache.keys()).filter(request => !assets.has(request.url))
    await Promise.all(obsolete.map(request => cache.delete(request)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !assets.has(request.url) || request.headers.has('range')) return
  if (request.cache === 'no-store' || request.cache === 'reload') return
  const type = types[request.url.split('.').pop()]
  if (!type) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName).catch(() => null)
    const hit = await cache?.match(request).catch(() => null)
    if (hit) return hit
    const response = await fetch(request)
    if (cache && response.status === 200 && !response.redirected && type.test(response.headers.get('content-type'))) {
      event.waitUntil(cache.put(request, response.clone()).catch(() => undefined))
    }
    return response
  })())
})
