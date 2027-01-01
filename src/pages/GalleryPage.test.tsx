import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { albums, type Album } from '../data/gallery'
import { restoreLanguage } from '../app/i18n'
import GalleryPage from './GalleryPage'

vi.mock('../data/gallery', () => ({ albums: [] }))
vi.mock('../app/preferences', () => ({ preference: () => 'en' }))

const photo = { src: '/first.webp', description: { en: 'Speaker', fr: 'Intervenant' } }
const panel: Album = {
  id: 'panel', category: 'panel', title: { en: 'Discussion', fr: 'Débat' },
  photos: [photo, { ...photo, src: '/second.webp' }],
}

async function render(query = '') {
  await restoreLanguage()
  return renderToStaticMarkup(<MemoryRouter initialEntries={['/gallery/' + query]}><GalleryPage /></MemoryRouter>)
}

afterEach(() => { albums.length = 0 })

it('offers a contact link when there are no albums', async () => {
  const html = await render()
  expect(html).toContain('/contacts?topic=other')
  expect(html).not.toContain('<img')
})

it('only renders the cover before opening an album', async () => {
  albums.push(panel)
  const html = await render()
  expect(html).toContain('2 photos')
  expect(html).toContain('/first.webp')
  expect(html).not.toContain('/second.webp')
  expect(html).not.toContain('filter-bar')
})

it('filters by category and falls back to all albums for unknown values', async () => {
  albums.push(panel, { ...panel, id: 'talk', category: 'conference', cover: '/cover.webp', photos: [photo] })
  const filtered = await render('?category=conference')
  expect(filtered).toContain('1 photo')
  expect(filtered).toContain('/cover.webp')
  expect(filtered).not.toContain('/first.webp')
  expect((await render('?category=unknown')).match(/aria-haspopup="dialog"/g)).toHaveLength(2)
})
