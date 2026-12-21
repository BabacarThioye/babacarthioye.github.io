import { timeline } from '../../data/portfolio'
import { usePortfolioPreferences } from '../../app/preferences'
export type TimelineKind = keyof typeof timeline
export function Timeline({ kind }: { kind: TimelineKind }) { const { language } = usePortfolioPreferences(); return <div className="timeline">{timeline[kind].map((item) => <article className="timeline-item" key={item.title.en}><span>{item.period[language]}</span><div><h3>{item.title[language]}</h3><strong>{item.org[language]}</strong><p>{item.description[language]}</p></div></article>)}</div> }
