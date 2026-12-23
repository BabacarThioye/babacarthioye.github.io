import { ArrowUpRight } from 'lucide-react'
import { publications } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { EmptyState } from '../features/content/EmptyState'
import { SectionLayout } from '../features/content/SectionLayout'

export function PublicationsPage() { const { language } = usePortfolioPreferences(); return <SectionLayout section="publications">{(copy) => publications.length ? <div className="publication-list">{publications.map((publication) => <article className="publication-card" key={publication.title}><span>{publication.type[language]} · {publication.year}</span><h3>{publication.title}</h3><p className="publication-authors">{publication.authors}</p><strong>{publication.venue}</strong><p>{publication.abstract[language]}</p><a className="text-link" href={publication.url} target="_blank" rel="noreferrer">{copy.viewPublication} <ArrowUpRight size={14} aria-hidden="true" /></a></article>)}</div> : <EmptyState label={copy.empty} text={copy.emptyText} />}</SectionLayout> }
