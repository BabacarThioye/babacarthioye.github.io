import { describe, expect, it } from 'vitest'
import { bookingWindow, isBookableDate } from './availabilityRules'

const rules = { ownerTimezone: 'Europe/Luxembourg', workingDays: [1, 2, 3, 4, 5], minimumNoticeHours: 24, maximumBookingDays: 30, disabledDates: ['2026-11-11'] }
const now = new Date('2026-10-28T09:00:00Z')
const range = bookingWindow(now, rules)

describe('booking availability rules', () => {
  it('accepts a working day inside the booking horizon', () => expect(isBookableDate('2026-10-30', range, rules)).toBe(true))
  it('rejects weekends, past dates, disabled dates, and dates outside the horizon', () => {
    expect(isBookableDate('2026-10-25', range, rules)).toBe(false)
    expect(isBookableDate('2026-10-27', range, rules)).toBe(false)
    expect(isBookableDate('2026-11-11', range, rules)).toBe(false)
    expect(isBookableDate('2026-12-01', range, rules)).toBe(false)
  })
  it('rejects invalid dates and uses calendar days across a daylight saving change', () => {
    const current = new Date('2026-10-23T09:00:00Z')
    const short = { ...rules, maximumBookingDays: 3 }
    expect(isBookableDate('2026-10-26', bookingWindow(current, short), short)).toBe(true)
    const february = bookingWindow(new Date('2026-02-24T10:00:00Z'), rules)
    expect(isBookableDate('2026-02-31', february, rules)).toBe(false)
  })
  it('uses the Luxembourg date after the notice period, including at a month boundary', () => {
    expect(isBookableDate('2026-10-28', range, rules)).toBe(false)
    expect(isBookableDate('2026-10-29', range, rules)).toBe(true)
    const late = bookingWindow(new Date('2026-06-29T22:30:00Z'), rules)
    expect(late.first).toBe('2026-07-01')
    expect(late.last).toBe('2026-07-30')
  })
})
