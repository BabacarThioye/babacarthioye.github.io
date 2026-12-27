import { useTranslation } from 'react-i18next'
import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

const revealSelector = '.institutional-overview, .metrics-section, .presentation-section, .area-card, .work-card, .service-card, .publication-card, .recognition-card, .contact-method, .contact-form-panel, .timeline-item, .booking-info, .booking-form'
const tiltSelector = '.area-card, .work-card, .service-card, .publication-card, .recognition-card, .metric-card'
const magneticSelector = '.primary-button, .toolbar-button, .back-to-top'

export function InterfaceEffects({ routeKey }: { routeKey: string }) {
  const { i18n } = useTranslation()
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(pointer: fine)')
    if (reducedMotion.matches) return

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>(revealSelector))
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      }),
      { threshold: 0 },
    )
    revealItems.forEach((item) => observer.observe(item))

    if (!finePointer.matches) return () => observer.disconnect()

    let frame = 0
    const onPointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`)
        document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`)
        document.documentElement.classList.add('has-custom-cursor')
      })
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const tiltCards = Array.from(document.querySelectorAll<HTMLElement>(tiltSelector))
    const onTilt = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement
      const rect = card.getBoundingClientRect()
      const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -5
      const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 5
      card.style.setProperty('--tilt-transform', `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`)
      card.classList.add('is-tilting')
    }
    const resetTilt = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement
      card.classList.remove('is-tilting')
      card.style.removeProperty('--tilt-transform')
    }
    tiltCards.forEach((card) => {
      card.addEventListener('pointermove', onTilt)
      card.addEventListener('pointerleave', resetTilt)
    })

    const magneticItems = Array.from(document.querySelectorAll<HTMLElement>(magneticSelector))
    const onMagneticMove = (event: PointerEvent) => {
      const element = event.currentTarget as HTMLElement
      const rect = element.getBoundingClientRect()
      const x = (event.clientX - rect.left - rect.width / 2) * 0.16
      const y = (event.clientY - rect.top - rect.height / 2) * 0.16
      element.style.transform = `translate(${x}px, ${y}px)`
    }
    const resetMagnetic = (event: PointerEvent) => { (event.currentTarget as HTMLElement).style.removeProperty('transform') }
    magneticItems.forEach((item) => {
      item.addEventListener('pointermove', onMagneticMove)
      item.addEventListener('pointerleave', resetMagnetic)
    })

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onPointerMove)
      tiltCards.forEach((card) => {
        card.removeEventListener('pointermove', onTilt)
        card.removeEventListener('pointerleave', resetTilt)
      })
      magneticItems.forEach((item) => {
        item.removeEventListener('pointermove', onMagneticMove)
        item.removeEventListener('pointerleave', resetMagnetic)
      })
    }
  }, [routeKey])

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
    <button className={`back-to-top${showBackToTop ? ' back-to-top-visible' : ''}`} type="button" onClick={backToTop} tabIndex={showBackToTop ? 0 : -1} aria-label={i18n.resolvedLanguage === 'fr' ? 'Haut de page' : 'Back to top'}>
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  </>
}
