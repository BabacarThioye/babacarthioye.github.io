import type { LocalizedText } from '../app/types'
import type { en } from '../app/locales/en'

type Photo = {
  src: string
  description: LocalizedText
  credit?: string
}

export type Album = {
  id: string
  category: keyof typeof en.content.galleryCategories
  title: LocalizedText
  date?: string // YYYY-MM-DD
  location?: string
  cover?: string
  photos: [Photo, ...Photo[]]
}

// Only explicitly imported photos are published. See README.md for an example.
export const albums: Album[] = []
