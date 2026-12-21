import { ArrowUpRight, Award } from 'lucide-react'
import { awards } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { EmptyState } from '../features/content/EmptyState'
import { SectionLayout } from '../features/content/SectionLayout'

export function AwardsPage() { const { language } = usePortfolioPreferences(); return <SectionLayout section="awards">{(copy) => awards.length ? <div className="recognition-grid">{awards.map((award) => <article className="recognition-card" key={award.title.en}><Award size={20} aria-hidden="true" /><span>{award.category[language]} · {award.year}</span><h3>{award.title[language]}</h3><p>{award.institution}</p><a className="text-link" href={award.url} target="_blank" rel="noreferrer">{copy.source} <ArrowUpRight size={14} aria-hidden="true" /></a></article>)}</div> : <EmptyState label={copy.empty} text={copy.emptyText} />}</SectionLayout> }
