import { profile } from '../data/portfolio'
export function updatePageMeta(name: string, description: string, path: string, indexed: boolean) {
  const title = name + ' — ' + profile.name
  document.title = title
  const url = new URL(import.meta.env.BASE_URL + (path === '/' ? '' : path.slice(1) + '/'), location.origin).href
  const tags = {
    description, 'og:title': title, 'og:description': description,
    'og:url': url, robots: indexed ? 'index,follow' : 'noindex',
  }
  for (const [key, content] of Object.entries(tags)) {
    const attr = key.startsWith('og:') ? 'property' : 'name'
    const tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`) ?? document.createElement('meta')
    tag.setAttribute(attr, key)
    tag.content = content
    if (!tag.isConnected) document.head.append(tag)
  }
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.createElement('link')
  if (indexed) {
    canonical.rel = 'canonical'
    canonical.href = url
    if (!canonical.isConnected) document.head.append(canonical)
  } else canonical.remove()
}
