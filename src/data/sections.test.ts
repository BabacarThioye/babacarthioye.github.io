import { describe, expect, it } from 'vitest'
import { en, headings as headingsEn } from '../app/locales/en'
import { fr, headings as headingsFr } from '../app/locales/fr'
import { labsCopy } from '../features/labs/copy'
import { espCopy } from '../features/labs/esp/copy'
import { contactCopy } from '../features/content/contactCopy'
import { bookingCopy } from '../features/booking/bookingCopy'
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
    for (const { progress } of [en, fr]) {
      expect(Object.keys(progress).sort()).toEqual([...ids, 'booking'].sort())
    }
  })

  it('keeps all translation keys, placeholders and lists in sync, including lazy pages', () => {
    function structure(value: unknown): unknown {
      if (typeof value === 'string') {
        expect(value.trim()).not.toBe('')
        return value.match(/{{[^}]+}}/g)?.sort() ?? []
      }
      if (Array.isArray(value)) return value.map(structure)
      return Object.fromEntries(Object.entries(value as object).map(([key, item]) => [key, structure(item)]))
    }
    for (const labels of [{ en, fr }, bookingCopy, contactCopy, labsCopy, espCopy]) {
      expect(structure(labels.fr)).toEqual(structure(labels.en))
    }
  })

  it('keeps the same contact topic IDs and distinct email subjects in both languages', () => {
    expect(Object.keys(en.content.contactTopics)).toEqual(Object.keys(fr.content.contactTopics))
    for (const { contactTopics } of [en.content, fr.content]) {
      const subjects = Object.values(contactTopics).map(label => label.trim())
      expect(new Set(subjects).size).toBe(subjects.length)
      for (const subject of subjects) expect(subject).toMatch(/^[^\r\n]{1,100}$/)
      expect(contactTopics.supervision).toBeTruthy()
      for (const { topic } of services) expect(contactTopics[topic]).toBeTruthy()
    }
  })
})
