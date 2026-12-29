import { useRef, useState, type FormEvent } from 'react'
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
  const [month, setMonth] = useState(() => new Date(range.first + 'T12:00:00'))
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
          <button type="button" disabled={localDate(day(1)) <= range.first} onClick={() => changeMonth(day(1, -1))} aria-label={t.back}><ArrowLeft size={18} /></button>
          <strong>{month.toLocaleDateString(language, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" disabled={localDate(day(1, 1)) > range.last} onClick={() => changeMonth(day(1, 1))} aria-label={t.next}><ArrowRight size={18} /></button>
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
  const [type, setType] = useState(meetings[0])
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState<TimeSlot>()
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const notice = error === 'BOOKING_NOT_CONFIGURED' ? t.unavailable
    : error === 'SLOT_UNAVAILABLE' ? t.conflict
    : error === 'RATE_LIMITED' || error === 'BUSY' ? t.busy : error ? t.failed : ''
  const [submitted, setSubmitted] = useState<'email-sent' | 'email-unconfirmed'>()
  const disabled = !slot || isSubmitting
  const availabilityRequest = useRef(0)
  const requestId = useRef<string | null>(null)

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
    if (!type || !date || !slot || isSubmitting) return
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
      document.getElementById('main-content')?.focus()
    } else {
      const code = result.error?.code || 'SERVICE_UNAVAILABLE'
      if (code === 'SLOT_UNAVAILABLE') {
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
        {slot && <strong>{type.title[language]} · {new Date(slot.start).toLocaleString(language, {
          dateStyle: 'full', timeStyle: 'short', timeZone: timezone,
        })} ({timezone})</strong>}
        <p>{submitted === 'email-sent' ? t.pendingText : t.pendingWithoutEmail}</p>
      </section>
    </article>
  )

  return (
    <article className="booking-page">
      <header className="booking-heading">
        <p className="page-eyebrow"><CalendarDays size={16} />{translate('booking')}</p>
        <h1>{t.title}</h1><p>{t.intro}</p>
      </header>
      <div className="booking-layout">
        <aside className="booking-info">
          <div className="booking-avatar" aria-hidden="true">BT</div>
          <h2>Babacar THIOYE</h2>
          <p>{t.role}</p>
          <dl>
            <div><dt><Clock3 size={16} /></dt><dd>{type?.durationMinutes ?? 0} min</dd></div>
            <div><dt><Globe2 size={16} /></dt><dd>{timezone}</dd></div>
            <div><dt><ShieldCheck size={16} /></dt><dd>{t.review}</dd></div>
          </dl>
          <p className="booking-format">{t.format}</p>
        </aside>
        <form className="booking-form" onSubmit={onSubmit} inert={isSubmitting}
          onInput={() => { requestId.current = null }}>
          <fieldset>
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
          </fieldset>
          <Calendar date={date} select={selectDate} />
          <fieldset>
            <legend>{t.time}</legend>
            {!date ? <p className="booking-empty">{t.selectDate}</p> : loading ? (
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
                {(!slots.length || (notice && !slot)) && <p className="booking-empty" role="status">{notice || t.noSlots}</p>}
              </div>
            )}
          </fieldset>
          <fieldset disabled={disabled}>
            <legend>{t.details}</legend>
            {fields.map(({ name, maxLength }) => (
              <label key={name}>{t[name]}
                <input name={name} type={name === 'email' ? 'email' : 'text'} required={name !== 'organization'} maxLength={maxLength} />
              </label>
            ))}
            <label className="booking-full">{t.description}<textarea name="description" required maxLength={2000} rows={5} /></label>
            <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label className="booking-consent"><input name="consent" type="checkbox" required />{t.consent}</label>
          </fieldset>
          <p className="booking-privacy"><ShieldCheck size={16} />{t.privacy}</p>
          {notice && slot && <p className="booking-error" role="alert">{notice}</p>}
          {isSubmitting && <div className="booking-progress" role="status"><span>{t.confirming}</span><i /></div>}
          <button className="primary-button" type="submit" disabled={disabled}>
            {isSubmitting ? t.confirming : t.submit}<ArrowRight size={16} />
          </button>
        </form>
      </div>
    </article>
  )
}
