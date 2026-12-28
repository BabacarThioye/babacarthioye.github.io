import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Globe2, ShieldCheck } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { bookingConfig } from './config/bookingConfig'
import { meetingTypes } from './config/meetingTypes'
import { getAvailableSlots, submitBooking } from './services/bookingApi'
import type { TimeSlot } from './types/booking'

const labels = {
  en: {
    title: 'Schedule a conversation',
    intro: 'Select a meeting type and an available time. A confirmed event is created immediately after the final availability check.',
    type: '1. Meeting type',
    date: '2. Date', time: '3. Time', details: '4. Your details',
    privacy: 'Your data is used only to arrange this meeting. Confirmation emails are sent when delivery succeeds.',
    selectDate: 'Select a date first', unavailable: 'Availability is not configured yet.',
    submit: 'Confirm meeting', confirming: 'Creating the confirmed calendar event',
    pending: 'Meeting confirmed',
    pendingText: 'Your meeting has been confirmed. Confirmation emails have been sent to both participants.',
    pendingWithoutEmail: 'Your meeting has been confirmed. Email delivery could not be confirmed; please keep this page’s confirmation as your reference.',
    consent: 'I consent to the processing of these details to arrange this meeting.',
    name: 'Full name', email: 'Email address', organization: 'Organization (optional)',
    subject: 'Meeting subject', description: 'What would you like to discuss?',
    back: 'Back', next: 'Next',
    loading: 'Checking the calendar for available times',
    noSlots: 'No available time is currently returned for this date.',
    format: 'Video call or agreed format',
    review: 'Availability checked before confirmation',
  },
  fr: {
    title: 'Planifier un échange',
    intro: 'Choisissez un type de rendez-vous et un créneau disponible. Un événement confirmé est créé après la vérification finale de disponibilité.',
    type: '1. Type de rendez-vous',
    date: '2. Date', time: '3. Heure', details: '4. Vos coordonnées',
    privacy: 'Vos données sont utilisées uniquement pour organiser ce rendez-vous. Des e-mails de confirmation sont envoyés lorsque leur envoi aboutit.',
    selectDate: 'Sélectionnez d’abord une date', unavailable: 'Le service de disponibilité n’est pas encore configuré.',
    submit: 'Confirmer le rendez-vous', confirming: 'Création de l’événement confirmé dans le calendrier',
    pending: 'Rendez-vous confirmé',
    pendingText: 'Votre rendez-vous est confirmé. Des e-mails de confirmation ont été envoyés aux deux participants.',
    pendingWithoutEmail: 'Votre rendez-vous est confirmé. L’envoi des e-mails n’a pas pu être confirmé ; conservez cette confirmation comme référence.',
    consent: 'J’accepte le traitement de ces informations afin d’organiser ce rendez-vous.',
    name: 'Nom complet', email: 'Adresse e-mail', organization: 'Organisation (facultatif)',
    subject: 'Objet du rendez-vous', description: 'De quoi souhaitez-vous discuter ?',
    back: 'Retour', next: 'Suivant',
    loading: 'Vérification du calendrier pour trouver les créneaux libres',
    noSlots: 'Aucun créneau disponible n’est actuellement renvoyé pour cette date.',
    format: 'Visioconférence ou format convenu',
    review: 'Disponibilité vérifiée avant confirmation',
  },
} as const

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
  const t = labels[language]
  const [now] = useState(() => new Date())
  const [month, setMonth] = useState(now)
  const day = (number: number, offset = 0) => new Date(month.getFullYear(), month.getMonth() + offset, number)
  const start = (day(1).getDay() + 6) % 7
  const total = day(0, 1).getDate()
  const today = localDate(now)
  const latest = localDate(new Date(now.getTime() + bookingConfig.maximumBookingDays * 86400000))
  const weekdays = language === 'fr' ? 'LMMJVSD' : 'MTWTFSS'

  return (
    <fieldset>
      <legend>{t.date}</legend>
      <div className="calendar">
        <div className="calendar-header">
          <button type="button" onClick={() => setMonth(day(1, -1))} aria-label={t.back}><ArrowLeft size={18} /></button>
          <strong>{month.toLocaleDateString(language, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" onClick={() => setMonth(day(1, 1))} aria-label={t.next}><ArrowRight size={18} /></button>
        </div>
        <div className="calendar-grid" aria-label={t.date}>
          {Array.from(weekdays, (letter, i) => <span key={i}>{letter}</span>)}
          {Array.from({ length: start }, (_, i) => <i key={i} />)}
          {Array.from({ length: total }, (_, i) => {
            const value = localDate(day(i + 1))
            return (
              <button type="button" key={value} disabled={value < today || value > latest}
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
  const { language, t: translate } = usePortfolio()
  const t = labels[language]
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || bookingConfig.ownerTimezone
  const [type, setType] = useState(meetings[0])
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState<TimeSlot>()
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notice, setNotice] = useState('')
  const [submitted, setSubmitted] = useState<'email-sent' | 'email-unconfirmed'>()
  const disabled = !slot || isSubmitting
  const availabilityRequest = useRef(0)
  const requestId = useRef<string | null>(null)

  async function selectDate(value: string) {
    requestId.current = null
    const request = ++availabilityRequest.current
    setDate(value)
    setSlot(undefined)
    setNotice('')
    setSlots([])
    if (!type || !value) return
    setLoading(true)
    const result = await getAvailableSlots(value, type.id, timezone)
    if (request !== availabilityRequest.current) return
    setSlots(result.data ?? [])
    if (!result.success) {
      setNotice(result.error?.code === 'BOOKING_NOT_CONFIGURED' ? t.unavailable : result.error?.message ?? t.noSlots)
    }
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
    } else setNotice(result.error?.message ?? t.unavailable)
    setIsSubmitting(false)
  }

  if (submitted) return (
    <article className="booking-page">
      <section className="booking-success">
        <Check size={32} /><h2>{t.pending}</h2>
        <p>{submitted === 'email-sent' ? t.pendingText : t.pendingWithoutEmail}</p>
      </section>
    </article>
  )

  return (
    <article className="booking-page">
      <header className="booking-heading">
        <p className="page-eyebrow"><CalendarDays size={16} />{translate('booking')}</p>
        <h2>{t.title}</h2><p>{t.intro}</p>
      </header>
      <div className="booking-layout">
        <aside className="booking-info">
          <div className="booking-avatar" aria-hidden="true">BT</div>
          <h3>Babacar Thioye</h3>
          <p>{language === 'fr' ? 'Doctorant · Cybersécurité et ingénierie logicielle' : 'PhD Researcher · Cybersecurity & Software Engineering'}</p>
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
                  <button type="button" key={item.start} onClick={() => { requestId.current = null; setSlot(item) }}
                    className={slot?.start === item.start ? 'slot-selected' : ''}>
                    {new Date(item.start).toLocaleTimeString(language, { timeZone: timezone, hour: '2-digit', minute: '2-digit' })}
                  </button>
                ))}
                {!slots.length && <p className="booking-empty">{notice || t.noSlots}</p>}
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
