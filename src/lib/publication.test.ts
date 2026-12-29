import { describe, expect, it } from 'vitest'
import { midandro } from '../data/portfolio'
import { bibtex } from './publication'

describe('Mid@ndro bibliography', () => {
  it('exports the six authors in publication order and the full proceedings reference', () => {
    const reference = bibtex(midandro)
    const authors = [
      'SAWADOGO, Zakaria', 'THIOYE, Babacar', 'GAYE, Ibrahima',
      'DEMBELE, Jean-Marie', 'MENDY, Gervais', 'OUYA, Samuel',
    ]
    expect(reference).toContain('author = {' + authors.join(' and ') + '}')
    expect(reference).toContain('booktitle = {' + midandro.conference + '}')
    expect(reference).toContain('year = {2023}')
    expect(reference).toContain('pages = {1--5}')
    expect(reference).toContain('doi = {10.1109/CloudTech58737.2023.10366106}')
  })

  it('uses the same DOI for the citation count and the publication link', () => {
    expect(midandro.citations?.source).toBe(midandro.url.replace('doi.org/', 'api.crossref.org/works/'))
  })
})
