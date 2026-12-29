import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Globe2, ShieldCheck } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { Link } from 'react-router-dom'
import { appsScriptEndpoint } from '../../lib/appsScript'
import { bookingWindow, isBookableDate } from './lib/availabilityRules'
import { bookingCopy } from './bookingCopy'
import { bookingConfig } from './config/bookingConfig'
import { meetingTypes } from './config/meetingTypes'
import { getAvailableSlots, submitBooking } from './services/bookingApi'
import type { TimeSlot } from './types/booking'

const meetings = meetingTypes.filter(item => item.enabled)
const fields = [
  { name: 'name', maxLength: 100 },
  { name: 'email', maxLength: 254 },
  { name: 'organization', maxLength: 120 },
  { name: 'subject', maxLength: 160 },
] as const

function localDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function Calendar({ date, select }: { date: string; select: (date: string) => void }) {
  const { language } = usePortfolio()
  const t = bookingCopy[language]
  const [range] = useState(() => bookingWindow(new Date(), bookingConfig))
  const [month, setMonth] = useState(() => new Date((date || range.first) + 'T12:00:00'))
  function changeMonth(value: Date) {
    setMonth(value)
    if (date) select('')
  }
  const day = (number: number, offset = 0) => new Date(month.getFullYear(), month.getMonth() + offset, number)
  const start = (day(1).getDay() + 6) % 7
  const total = day(0, 1).getDate()
  const dates = new Intl.DateTimeFormat(language, { dateStyle: 'full' })
  const weekdays = language === 'fr' ? 'LMMJVSD' : 'MTWTFSS'

  return (
    <fieldset>
      <legend>{t.date}</legend>
      <div className="calendar">
        <div className="calendar-header">
          <button type="button" disabled={localDate(day(1)) <= range.first} onClick={() => changeMonth(day(1, -1))} aria-label={t.previousMonth}><ArrowLeft size={18} /></button>
          <strong aria-live="polite">{month.toLocaleDateString(language, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" disabled={localDate(day(1, 1)) > range.last} onClick={() => changeMonth(day(1, 1))} aria-label={t.nextMonth}><ArrowRight size={18} /></button>
        </div>
        <div className="calendar-grid" aria-label={t.date}>
          {Array.from(weekdays, (letter, i) => <span key={i}>{letter}</span>)}
          {Array.from({ length: start }, (_, i) => <i key={i} />)}
          {Array.from({ length: total }, (_, i) => {
            const value = localDate(day(i + 1))
            return (
              <button type="button" key={value} disabled={!isBookableDate(value, range, bookingConfig)}
                aria-label={dates.format(day(i + 1))}
                aria-pressed={date === value} className={date === value ? 'calendar-selected' : ''}
                onClick={() => select(value)}>{i + 1}</button>
            )
          })}
        </div>
      </div>
    </fieldset>
  )
}

export default function BookingPage() {
  const { language, t: translate, copy } = usePortfolio()
  const t = bookingCopy[language]
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || bookingConfig.ownerTimezone
  const [step, setStep] = useState(0)
  const finalStep = step === t.steps.length - 1
  const progress = useRef<HTMLOListElement>(null)
  const [type, setType] = useState(meetings[0])
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState<TimeSlot>()
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const notice = error === 'BOOKING_NOT_CONFIGURED' ? t.unavailable
    : error === 'SLOT_UNAVAILABLE' ? t.conflict
    : error === 'RATE_LIMITED' || error === 'BUSY' ? t.busy : error ? (finalStep ? t.failed : t.scheduleError) : ''
  const [submitted, setSubmitted] = useState<'email-sent' | 'email-unconfirmed'>()
  const canContinue = step === 0 ? !!type : step === 1 ? !!date : !!slot
  const selectedDate = slot ? new Date(slot.start).toLocaleString(language, {
    dateStyle: 'full', timeStyle: 'short', timeZone: timezone,
  }) : date && new Date(date + 'T12:00:00').toLocaleDateString(language, { dateStyle: 'full' })
  const availabilityRequest = useRef(0)
  const requestId = useRef<string | null>(null)

  const previousStep = useRef(step)
  useLayoutEffect(() => {
    if (previousStep.current === step && !submitted) return
    previousStep.current = step
    const main = document.getElementById('main-content')
    const target = submitted ? main : progress.current
    target?.focus({ preventScroll: true })
    const top = submitted ? main : progress.current?.closest('.booking-layout')
    top?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [step, submitted])

  async function selectDate(value: string) {
    requestId.current = null
    const request = ++availabilityRequest.current
    setDate(value)
    setSlot(undefined)
    setError('')
    setSlots([])
    setLoading(Boolean(type && value))
    if (!type || !value) return
    const result = await getAvailableSlots(value, type.id, timezone)
    if (request !== availabilityRequest.current) return
    setSlots(result.data ?? [])
    if (!result.success) setError(result.error?.code || 'SERVICE_UNAVAILABLE')
    setLoading(false)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canContinue || isSubmitting) return
    if (!finalStep) {
      setStep(step + 1)
      return
    }
    if (!type || !date || !slot) return
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '')
    requestId.current ??= crypto.randomUUID()
    setIsSubmitting(true)
    const result = await submitBooking({
      meetingTypeId: type.id, date, start: slot.start, timezone, language,
      name: value('name'), email: value('email'), organization: value('organization'),
      subject: value('subject'), description: value('description'), website: value('website'),
      consent: value('consent') === 'on', idempotencyKey: requestId.current,
    })
    if (result.success === true && result.data?.status === 'approved' && result.data.requestId) {
      setSubmitted(result.data.notificationsSent === true ? 'email-sent' : 'email-unconfirmed')
    } else {
      const code = result.error?.code || 'SERVICE_UNAVAILABLE'
      if (code === 'SLOT_UNAVAILABLE') {
        setStep(2)
        setSlots(current => current.filter(item => item.start !== slot.start))
        setSlot(undefined)
        requestId.current = null
      }
      setError(code)
    }
    setIsSubmitting(false)
  }

  if (!appsScriptEndpoint) return (
    <article className="booking-page booking-success">
      <CalendarDays size={28} aria-hidden="true" />
      <h1>{t.title}</h1>
      <p>{t.offline}</p>
      <Link className="primary-button" to="/contacts">{copy.contactAction}</Link>
    </article>
  )

  if (submitted) return (
    <article className="booking-page">
      <section className="booking-success" role="status">
        <Check size={32} /><h1>{t.pending}</h1>
        <strong>{type.title[language]} · {selectedDate} ({timezone})</strong>
        <p>{submitted === 'email-sent' ? t.pendingText : t.pendingWithoutEmail}</p>
      </section>
    </article>
  )

  return (
    <article className="booking-page">
      <header className="booking-heading">
        <p className="page-eyebrow"><CalendarDays size={16} />{translate('booking')}</p>
        <h1>{t.title}</h1>
      </header>
      <div className="booking-layout">
        <aside className="booking-info">
          <div className="flex items-center gap-f13">
            <div className="booking-avatar" aria-hidden="true">BT</div>
            <div><h2>Babacar THIOYE</h2><p>{t.role}</p></div>
          </div>
          <ul className="booking-summary">
            <li><Clock3 size={17} />{type.title[language]} · {type.durationMinutes} min</li>
            {selectedDate && <li><CalendarDays size={17} />{selectedDate}</li>}
            <li><Globe2 size={17} />{timezone}</li>
          </ul>
          <p className="booking-format">{finalStep ? t.review : t.format}</p>
        </aside>
        <form className="booking-form" onSubmit={onSubmit} aria-busy={isSubmitting}
          onInput={() => { requestId.current = null }}>
          <ol className="booking-steps" ref={progress} tabIndex={-1}
            aria-label={`${t.step} ${step + 1} / ${t.steps.length} · ${t.steps[step]}`}>
            {t.steps.map((label, index) => (
              <li key={index} aria-current={index === step ? 'step' : undefined} className={index < step ? 'complete' : ''}>
                <span>{index < step ? <Check size={16} aria-hidden="true" /> : index + 1}</span>{label}
              </li>
            ))}
          </ol>
          {step === 0 && <fieldset>
            <legend>{t.type}</legend>
            <div className="meeting-type-list">
              {meetings.map(item => (
                <label className={type === item ? 'meeting-type selected' : 'meeting-type'} key={item.id}>
                  <input type="radio" name="meeting-type" checked={type === item}
                    onChange={() => { setType(item); void selectDate('') }} />
                  <span><strong>{item.title[language]}</strong><small>{item.description[language]}</small></span>
                  <b>{item.durationMinutes} min</b>
                </label>
              ))}
            </div>
          </fieldset>}
          {step === 1 && <Calendar date={date} select={selectDate} />}
          {step === 2 && <fieldset>
            <legend>{t.time}</legend>
            {loading ? (
              <div className="booking-slot-skeleton" aria-live="polite"><p>{t.loading}</p><i /><i /><i /></div>
            ) : (
              <div className="slot-list">
                {slots.map(item => (
                  <button type="button" key={item.start} aria-pressed={slot?.start === item.start}
                    onClick={() => { requestId.current = null; setSlot(item); setError('') }}
                    className={slot?.start === item.start ? 'slot-selected' : ''}>
                    {new Date(item.start).toLocaleString(language, {
                      ...(localDate(new Date(item.start)) !== date && { day: 'numeric', month: 'short' }),
                      timeZone: timezone, hour: '2-digit', minute: '2-digit',
                    })}
                  </button>
                ))}
                {(notice || !slots.length) && <div className="booking-empty">
                  <p role="status">{notice || t.noSlots}</p>
                  <button type="button" className="text-link" onClick={() => selectDate(date)}>{t.retry}</button>
                </div>}
              </div>
            )}
          </fieldset>}
          {/* Keep the draft in the form while excluding inactive controls from validation. */}
          <fieldset hidden={!finalStep} disabled={!finalStep || isSubmitting}>
            <legend>{t.details}</legend>
            {fields.map(({ name, maxLength }) => (
              <label key={name}>{t[name]}
                <input name={name} type={name === 'email' ? 'email' : 'text'} required={name !== 'organization'} maxLength={maxLength} />
              </label>
            ))}
            <label className="booking-full">{t.description}<textarea name="description" required maxLength={2000} rows={4} /></label>
            <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label className="booking-consent"><input name="consent" type="checkbox" required />{t.consent}</label>
          </fieldset>
          {finalStep && <p className="booking-privacy"><ShieldCheck size={16} />{t.privacy}</p>}
          {finalStep && notice && <p className="booking-error" role="alert">{notice}</p>}
          {isSubmitting && <div className="booking-progress" role="status"><span>{t.confirming}</span><i /></div>}
          <div className="booking-actions" data-final={finalStep}>
            {step > 0 && <button type="button" className="text-link" disabled={isSubmitting}
              onClick={() => { if (finalStep) setError(''); setStep(step - 1) }}>
              <ArrowLeft size={16} />{t.back}
            </button>}
            <button type="submit" className="primary-button" disabled={!canContinue || isSubmitting}>
              {finalStep ? t.submit : t.next}{finalStep ? <Check size={16} /> : <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </article>
  )
}
