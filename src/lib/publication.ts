import type { Publication } from '../data/portfolio'

export function bibtex(paper: Publication) {
  const year = paper.published.slice(0, 4)
  const authors = paper.authors.map(name => {
    const parts = name.split(' ')
    const surname = parts.pop()
    return surname + ', ' + parts.join(' ')
  })
  return [
    '@inproceedings{' + paper.authors[0].split(' ').at(-1) + year + paper.title.split(':')[0].replace(/[^a-zA-Z0-9]/g, '') + ',',
    '  author = {' + authors.join(' and ') + '},',
    '  title = {{' + paper.title + '}},',
    '  booktitle = {' + paper.conference + '},',
    '  year = {' + year + '},',
    '  pages = {' + paper.pages.replace('–', '--') + '},',
    '  doi = {' + paper.url.replace('https://doi.org/', '') + '}',
    '}',
  ].join('\n')
}
