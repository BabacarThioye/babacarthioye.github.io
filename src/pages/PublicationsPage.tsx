import { Fragment, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Quote } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { publications, midandro, type Publication } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'
import { bibtex } from '../lib/publication'

function CitePaper({ paper }: { paper: Publication }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'copyBib' | 'copied' | 'copyError'>('copyBib')
  const reference = bibtex(paper)

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference)
      setStatus('copied')
    } catch {
      setStatus('copyError')
    }
  }

  return (
    <details className="citation" onToggle={event => { if (!event.currentTarget.open) setStatus('copyBib') }}>
      <summary>{t('content.cite')} · BibTeX</summary>
      <pre><code>{reference}</code></pre>
      <div className="flex flex-wrap gap-x-f21">
        <button type="button" className="text-link" onClick={copyReference}>
          {status === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-live="polite">{t('content.' + status)}</span>
        </button>
        <a className="text-link" href={'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(reference)}
          download={paper.url.split('/').pop() + '.bib'}>
          <Download size={16} aria-hidden="true" />{t('content.downloadBib')}
        </a>
      </div>
    </details>
  )
}

export default function PublicationsPage() {
  const { t, language, copy } = usePortfolio()
  const dates = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' })
  return (
    <div className="publication-list">
      {publications.map(paper => (
        <article className="publication-card" key={paper.url}>
          <span>{paper.type[language]} · {dates.format(new Date(paper.published))}</span>
          <h2 lang="en">{paper.title}</h2>
          <p className="publication-authors">
            {paper.authors.map((name, index) => (
              <Fragment key={name}>
                {index > 0 && ', '}
                {name === 'Babacar THIOYE' ? <strong>{name}</strong> : name}
              </Fragment>
            ))}
          </p>
          <strong>{paper.venue}</strong> · {paper.location[language]} · pp. {paper.pages}
          <p>{paper.abstract[language]}</p>
          {paper.citations && (
            <a className="citation-count" href={paper.citations.source} target="_blank" rel="noreferrer">
              <Quote size={16} aria-hidden="true" />
              <span>{paper.citations.count} {t('content.citationCount', { count: paper.citations.count })}</span>
              <span>{copy.indexed} · {dates.format(new Date(paper.citations.indexed))}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <div className="flex flex-wrap gap-x-f21 gap-y-f8">
            <a className="text-link" href={paper.url} target="_blank" rel="noreferrer">
              DOI · {paper.url.replace('https://doi.org/', '')} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            {paper === midandro && <Link className="text-link" to="/research">{copy.research[0]}</Link>}
          </div>
          <CitePaper paper={paper} />
        </article>
      ))}
    </div>
  )
}
