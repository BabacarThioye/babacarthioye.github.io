import type { bookingConfig } from '../config/bookingConfig'

type AvailabilityRules = typeof bookingConfig

export function bookingWindow(now: Date, rules: AvailabilityRules) {
  // Apply elapsed hours before converting to the calendar owner's local dates.
  const dates = new Intl.DateTimeFormat('sv-SE', { timeZone: rules.ownerTimezone })
  return {
    first: dates.format(now.getTime() + rules.minimumNoticeHours * 3600000),
    last: dates.format(now.getTime() + rules.maximumBookingDays * 86400000),
  }
}

export function isBookableDate(date: string, range: ReturnType<typeof bookingWindow>, rules: AvailabilityRules) {
  const candidate = new Date(date + 'T00:00:00Z')
  return date >= range.first && date <= range.last && Number.isFinite(candidate.getTime()) &&
    candidate.toISOString().slice(0, 10) === date &&
    rules.workingDays.includes(candidate.getUTCDay() || 7) && !rules.disabledDates.includes(date)
}

export function localDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
