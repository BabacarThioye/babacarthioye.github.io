import { describe, expect, it } from 'vitest'
import { translations } from '../app/translations'
import { pageCopy } from '../features/content/pageCopy'
import { contactCopy } from '../features/content/contactCopy'
import { bookingCopy } from '../features/booking/bookingCopy'
import { headingsEn, headingsFr } from './headings'
import { featuredResearch } from './career'
import { services } from './portfolio'
import { portfolioSections } from './sections'

describe('Portfolio navigation', () => {
  it('links each featured research project to a page and describes it in both languages', () => {
    expect(featuredResearch.length).toBeGreaterThanOrEqual(2)
    expect(featuredResearch.length).toBeLessThanOrEqual(3)
    for (const project of featuredResearch) {
      expect(portfolioSections.some(section => section.path === project.to)).toBe(true)
      for (const language of ['en', 'fr'] as const) {
        expect(project.objective[language].trim()).toBeTruthy()
        expect(project.status[language].trim()).toBeTruthy()
      }
    }
  })

  it('publishes the same sections as the menu, once per language', () => {
    const ids = portfolioSections.map(item => item.id).sort()
    for (const headings of [headingsEn, headingsFr]) {
      expect(Object.keys(headings).sort()).toEqual(ids)
    }
    for (const { progress } of Object.values(translations)) {
      expect(Object.keys(progress).sort()).toEqual([...ids, 'booking'].sort())
    }
  })

  it('keeps interface and contact keys aligned across languages', () => {
    for (const { en, fr } of [pageCopy, translations, bookingCopy, contactCopy]) {
      expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
    }
  })

  it('keeps the same contact topic IDs and distinct email subjects in both languages', () => {
    expect(Object.keys(pageCopy.en.contactTopics)).toEqual(Object.keys(pageCopy.fr.contactTopics))
    for (const { contactTopics } of Object.values(pageCopy)) {
      const subjects = Object.values(contactTopics).map(label => label.trim())
      expect(new Set(subjects).size).toBe(subjects.length)
      for (const subject of subjects) expect(subject).toMatch(/^[^\r\n]{1,100}$/)
      expect(contactTopics.supervision).toBeTruthy()
      for (const { topic } of services) expect(contactTopics[topic]).toBeTruthy()
    }
  })
})
