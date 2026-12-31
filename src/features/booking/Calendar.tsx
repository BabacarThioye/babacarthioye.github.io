import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { bookingCopy } from './bookingCopy'
import { bookingConfig } from './config/bookingConfig'
import { bookingWindow, isBookableDate, localDate } from './lib/availabilityRules'

export function Calendar({ date, select }: { date: string; select: (date: string) => void }) {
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
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'narrow' })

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
          {Array.from({ length: 7 }, (_, i) => <span key={i}>{weekday.format(day(1 - start + i))}</span>)}
          {Array.from({ length: start }, (_, i) => <i key={i} />)}
          {Array.from({ length: total }, (_, i) => {
            const current = day(i + 1)
            const value = localDate(current)
            return (
              <button type="button" key={value} disabled={!isBookableDate(value, range, bookingConfig)}
                aria-label={dates.format(current)}
                aria-pressed={date === value} className={date === value ? 'calendar-selected' : ''}
                onClick={() => select(value)}>{i + 1}</button>
            )
          })}
        </div>
      </div>
    </fieldset>
  )
}
