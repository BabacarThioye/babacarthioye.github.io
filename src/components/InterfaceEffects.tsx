import { useTranslation } from 'react-i18next'
import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

const revealSelector = '.institutional-overview, .metrics-section, .presentation-section, .area-card, .work-card, .service-card, .publication-card, .recognition-card, .contact-direct, .contact-form-panel, .timeline-item, .booking-info, .booking-form'
const tiltSelector = '.area-card, .work-card, .service-card, .publication-card, .recognition-card, .metric-card'
const magneticSelector = '.primary-button, .toolbar-button, .back-to-top'

export function InterfaceEffects() {
  const { t } = useTranslation()
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(pointer: fine)')
    const root = document.documentElement
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        reveal.unobserve(entry.target)
      }
    })
    function watch(node: Element) {
      if (node.matches(revealSelector)) reveal.observe(node)
      node.querySelectorAll(revealSelector).forEach(item => reveal.observe(item))
    }
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) watch(node) })
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return
          reveal.unobserve(node)
          node.querySelectorAll(revealSelector).forEach(item => reveal.unobserve(item))
        })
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
      const next = event.target.closest<HTMLElement>(tiltSelector + ', ' + magneticSelector)
      if (next !== active) reset()
      active = next
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', event.clientX + 'px')
        root.style.setProperty('--cursor-y', event.clientY + 'px')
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
    function stop() {
      reset()
      reveal.disconnect()
      changes.disconnect()
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
    }
    function start() {
      stop()
      const main = document.querySelector('main')
      if (reduced.matches || !main) return
      watch(main)
      changes.observe(main, { childList: true, subtree: true })
      if (!pointer.matches) return
      window.addEventListener('pointermove', move, { passive: true })
      root.addEventListener('pointerleave', reset)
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

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setShowBackToTop(visible => y > (visible ? 0 : 480))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function backToTop() {
    document.getElementById('main-content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <>
    <span className="cursor-spotlight" aria-hidden="true" />
    <span className="custom-cursor" aria-hidden="true" />
    <button className={`back-to-top${showBackToTop ? ' back-to-top-visible' : ''}`} type="button" onClick={backToTop} tabIndex={showBackToTop ? 0 : -1} aria-label={t('backToTop')}>
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  </>
}
