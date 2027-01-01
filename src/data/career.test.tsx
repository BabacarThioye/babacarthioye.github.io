/// <reference types="node" />
import { existsSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { education, experiences, organisationName, period, projects, teaching } from './career'
import { midandro } from './portfolio'
import { Brand, OrganisationMark, Technologies } from '../features/content/Brand'

describe('Portfolio content', () => {
  const entries = [...education, ...experiences]

  it('uses valid periods and translated text throughout the timeline', () => {
    for (const entry of entries) {
      if (entry.start !== null) expect(entry.start).toMatch(/^\d{4}-(0[1-9]|1[012])$/)
      if (entry.end) {
        expect(entry.end).toMatch(/^\d{4}-(0[1-9]|1[012])$/)
        expect(entry.start <= entry.end).toBe(true)
      }
      for (const lang of ['en', 'fr'] as const) {
        expect(organisationName(entry.org, lang)).toBeTruthy()
        expect(entry.title[lang]).toBeTruthy()
        expect(entry.description[lang]).toBeTruthy()
        expect(period(entry, lang)).not.toContain('Invalid')
        if (entry.project) expect(entry.project.title[lang]).toBeTruthy()
      }
    }
  })

  it('keeps research, teaching and employment distinct', () => {
    expect(experiences.find(item => item.org === 'snt')?.start).toBe('2026-04')
    expect(education.find(item => item.org === 'snt')?.start).toBe('2026-04')
    expect(teaching.map(item => item.org)).toEqual(expect.arrayContaining(['esp', 'unchk', 'ucao']))
    expect(projects.find(item => item.org === 'lita')?.project.url).toBe(midandro.url)
    expect(experiences.filter(item => item.org === 'msae')).toHaveLength(2)
  })

  it.each(['givee', 'podplaytv'])('lists the current CTO role and platform for %s without inventing dates', org => {
    const roles = experiences.filter(entry => entry.org === org)
    expect(roles).toHaveLength(1)
    const role = roles[0]
    expect(period(role, 'en')).toBe('Current')
    expect(period(role, 'fr')).toBe('En cours')
    expect(projects.filter(entry => entry.org === org)).toHaveLength(1)
    expect(role.project?.category).toBe('platforms')
    for (const language of ['en', 'fr'] as const) {
      expect(role.title[language]).toContain('CTO')
      expect(role.project?.title[language]).toBe(organisationName(role.org, language))
    }
  })

  it('ships local assets for the timeline logos', () => {
    const html = renderToStaticMarkup(<>
      {entries.map(entry => <OrganisationMark key={entry.org + entry.title.en} org={entry.org} />)}
      <Brand name="Linux" />
      <Technologies items={[...new Set(entries.flatMap(entry => entry.stack))]} />
    </>)
    const paths = Array.from(html.matchAll(/src="([^"]+)"/g), match => match[1].split('?')[0])
    expect(paths).toContain(import.meta.env.BASE_URL + 'src/assets/icons/linux.webp')
    expect(paths.length).toBe(html.match(/<img /g)?.length)
    for (const path of paths) {
      expect(path.startsWith(import.meta.env.BASE_URL), path).toBe(true)
      const file = path.slice(import.meta.env.BASE_URL.length)
      expect(existsSync(file), path).toBe(true)
    }
  })
})
