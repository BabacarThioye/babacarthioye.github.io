import { useTranslation } from 'react-i18next'
import { ArrowUp } from 'lucide-react'
import { useEffect, useRef } from 'react'

const cards = '.area-card, .work-card, .service-card, .publication-card, .recognition-card'
const revealSelector = cards + ', .institutional-overview, .metrics-section, .presentation-section, .contact-direct, .contact-form-panel, .timeline-item, .booking-info, .booking-form'
const magneticSelector = '.primary-button, .toolbar-button, .back-to-top'
const interactiveSelector = cards + ', .metric-card, ' + magneticSelector

export function InterfaceEffects({ showBackToTop }: { showBackToTop: boolean }) {
  const { t } = useTranslation()
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(pointer: fine)')
    const root = document.documentElement
    if (!cursor.current) return
    const layer = cursor.current
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        reveal.unobserve(entry.target)
      }
    })
    function watch(node: Node, action: 'observe' | 'unobserve') {
      if (!(node instanceof Element)) return
      if (node.matches(revealSelector)) reveal[action](node)
      if (node.childElementCount) node.querySelectorAll(revealSelector).forEach(item => reveal[action](item))
    }
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => watch(node, 'unobserve'))
        record.addedNodes.forEach(node => watch(node, 'observe'))
      }
    })
    let frame = 0
    let active: HTMLElement | null = null
    function reset() {
      cancelAnimationFrame(frame)
      active?.classList.remove('is-tilting')
      active?.style.removeProperty('--tilt-transform')
      active?.style.removeProperty('transform')
      active = null
    }
    function move(event: PointerEvent) {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
      const next = event.target.closest<HTMLElement>(interactiveSelector)
      if (next !== active) reset()
      active = next
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        layer.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
        root.classList.add('has-custom-cursor')
        if (!active) return
        const rect = active.getBoundingClientRect()
        const x = event.clientX - rect.left - rect.width / 2
        const y = event.clientY - rect.top - rect.height / 2
        if (active.matches(magneticSelector)) {
          active.style.transform = `translate(${x * 0.16}px, ${y * 0.16}px)`
        } else {
          active.style.setProperty('--tilt-transform',
            `perspective(800px) rotateX(${-5 * y / rect.height}deg) rotateY(${5 * x / rect.width}deg) translateY(-3px)`)
          active.classList.add('is-tilting')
        }
      })
    }
    function leave() {
      reset()
      layer.style.removeProperty('transform')
      root.classList.remove('has-custom-cursor')
    }
    function stop() {
      leave()
      reveal.disconnect()
      changes.disconnect()
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
    }
    function start() {
      stop()
      const main = document.querySelector('main')
      if (reduced.matches || !main) return
      watch(main, 'observe')
      changes.observe(main, { childList: true, subtree: true })
      if (!pointer.matches) return
      window.addEventListener('pointermove', move, { passive: true })
      root.addEventListener('pointerleave', leave)
    }
    start()
    reduced.addEventListener('change', start)
    pointer.addEventListener('change', start)
    return () => {
      stop()
      reduced.removeEventListener('change', start)
      pointer.removeEventListener('change', start)
    }
  }, [])

  function backToTop() {
    document.getElementById('main-content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <>
    <div ref={cursor} className="cursor-layer" aria-hidden="true">
      <span className="cursor-spotlight" />
      <span className="custom-cursor" />
    </div>
    <button className={`back-to-top${showBackToTop ? ' back-to-top-visible' : ''}`} type="button" onClick={backToTop} tabIndex={showBackToTop ? 0 : -1} aria-label={t('backToTop')}>
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  </>
}
