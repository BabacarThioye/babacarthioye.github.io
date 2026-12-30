import { profile } from '../src/data/portfolio.ts'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { headingsEn } from '../src/data/headings.ts'
import { translations } from '../src/app/translations.ts'

// Publish a real entry point for each route, sharing the same hashed JS and CSS.
export function writePages(directory: string, base: string) {
  const site = 'https://babacarthioye.github.io' + base
  const template = readFileSync(join(directory, 'index.html'), 'utf8')
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  const urls: string[] = []

  function page(id: string, title: string, description: string, index = true) {
    const url = site + (id ? id + '/' : '')
    const name = escape(title + ' — ' + profile.name)
    const summary = escape(description)
    const head = [
      `<title>${name}</title>`,
      `<meta name="description" content="${summary}">`,
      `<meta property="og:title" content="${name}">`,
      `<meta property="og:description" content="${summary}">`,
      `<meta property="og:url" content="${url}">`,
      index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">',
    ]
    const html = template.replace('<!-- page-meta -->', () => head.join('\n    '))
    if (index) urls.push(url)
    if (id === '404') return writeFileSync(join(directory, '404.html'), html)
    mkdirSync(join(directory, id), { recursive: true })
    writeFileSync(join(directory, id, 'index.html'), html)
  }

  const en = translations.en
  page('', en.overview, en.siteDescription)
  for (const [id, [title, description]] of Object.entries(headingsEn)) page(id, title, description)
  page('booking', en.booking, en.bookingDescription, false)
  page('overview', en.overview, en.siteDescription, false)
  page('publication', ...headingsEn.publications, false)
  page('404', en.notFound, en.siteDescription, false)
  const entries = urls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n')
  writeFileSync(join(directory, 'sitemap.xml'), `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`)
  writeFileSync(join(directory, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + site + 'sitemap.xml\n')
}
