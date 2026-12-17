import { ArrowUpRight, Award } from 'lucide-react'
import { awards } from '../data/portfolio'
import { EmptyState } from '../features/content/EmptyState'
import { SectionLayout } from '../features/content/SectionLayout'

export function AwardsPage() { return <SectionLayout section="awards">{(copy) => awards.length ? <div className="recognition-grid">{awards.map((award) => <article className="recognition-card" key={award.title}><Award size={20} aria-hidden="true" /><span>{award.category} · {award.year}</span><h3>{award.title}</h3><p>{award.institution}</p><a className="text-link" href={award.url} target="_blank" rel="noreferrer">{copy.source} <ArrowUpRight size={14} aria-hidden="true" /></a></article>)}</div> : <EmptyState label={copy.empty} text={copy.emptyText} />}</SectionLayout> }
