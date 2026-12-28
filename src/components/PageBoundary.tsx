import { Component, type ReactNode } from 'react'
import { usePortfolio } from '../app/i18n'

function RetryPage() {
  const { t } = usePortfolio()
  return (
    <section className="not-found-page" role="alert">
      <h1>{t('pageError')}</h1>
      <button className="primary-button" onClick={() => location.reload()}>{t('reload')}</button>
    </section>
  )
}

// Keep navigation available if an import fails after a deployment.
export class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <RetryPage /> : this.props.children }
}
