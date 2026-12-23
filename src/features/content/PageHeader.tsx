import { useTranslation } from 'react-i18next'

interface PageHeaderProps { title: string; intro: string }

export function PageHeader({ title, intro }: PageHeaderProps) {
  const { t } = useTranslation()
  return <header className="section-page-heading"><p className="page-eyebrow">{t('brand')}</p><h2>{title}</h2><p>{intro}</p></header>
}
