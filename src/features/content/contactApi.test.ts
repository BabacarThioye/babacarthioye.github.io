/// <reference types="node" />
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { bookingConfig } from '../booking/config/bookingConfig'
import { meetingTypes } from '../booking/config/meetingTypes'
import { afterEach, describe, expect, it, vi } from 'vitest'

const source = ['Config', 'Validation', 'Code', 'Contact', 'Booking', 'Availability', 'Notifications']
  .map(file => readFileSync('apps-script/' + file + '.gs', 'utf8')).join('\n')

function service(owner = 'owner@example.org', quota = 20) {
  const cache = new Map<string, string>()
  const sendEmail = vi.fn()
  const releaseLock = vi.fn()
  const event = { deleteEvent: vi.fn(), setVisibility: vi.fn(), setTitle: vi.fn(), setDescription: vi.fn() }
  const createEvent = vi.fn(() => event)
  const getEvents = vi.fn<() => { getStartTime: () => Date; getEndTime: () => Date }[]>(() => [])
  const doPost = runInNewContext(source + '\ndoPost', {
    Date,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key: string) => key === 'OWNER_EMAIL' ? owner : 'test-calendar' }) },
    CacheService: { getScriptCache: () => ({ get: cache.get.bind(cache), put: cache.set.bind(cache), remove: cache.delete.bind(cache) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock }) },
    MailApp: { sendEmail, getRemainingDailyQuota: () => quota },
    CalendarApp: { Visibility: { PRIVATE: 'private' }, getCalendarById: () => ({ getEvents, createEvent }) },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      DigestAlgorithm: {}, base64EncodeWebSafe: String,
      computeDigest: (_: unknown, value: string) => createHash('sha256').update(value).digest('hex'),
      parseDate: (text: string) => new Date(text.replace(' ', 'T') + ':00Z'),
      formatDate: (date: Date, _: string, format: string) =>
        format === 'u' ? date.getUTCDay() || 7 : date.toISOString().slice(0, 10),
    },
    ContentService: { MimeType: {}, createTextOutput: (json: string) => ({ setMimeType: () => json }) },
  })
  const post = (body: string, type = 'text/plain;charset=utf-8') => JSON.parse(doPost({ postData: { contents: body, type } }))
  return { post, sendEmail, releaseLock, getEvents, createEvent, event, cache }
}

const request = {
  idempotencyKey: '82ea34bc-375d-412a-b2ee-a926ee872fb5',
  name: 'Test',
  email: 'visitor@example.org',
  website: '',
  subject: 'Collaboration de recherche',
  message: 'Bonjour,\nVoici mon message.',
}
const payload = (changes = {}) => JSON.stringify({ action: 'contact', request: { ...request, ...changes } })

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('Direct contact', () => {
  it('sends one plain-text message to both configured addresses and acknowledges retries', async () => {
    const { post, sendEmail } = service()
    vi.stubEnv('VITE_BOOKING_API_URL', 'https://example.org/exec')
    const fetch = vi.fn(async (_url: string, options: RequestInit) =>
      Response.json(post(String(options.body))))
    vi.stubGlobal('fetch', fetch)
    const { sendContact } = await import('./contactApi')
    const submission = { ...request, to: 'untrusted@example.org' }
    expect(await sendContact(submission)).toBe('sent')
    expect(await sendContact(submission)).toBe('sent')
    expect(await sendContact({ ...request, message: 'Different content' })).toBe('invalid')
    expect(await sendContact({ ...request, idempotencyKey: crypto.randomUUID() })).toBe('rateLimited')
    expect(sendEmail).toHaveBeenCalledExactlyOnceWith({
      to: 'owner@example.org,babacar.thioye@uni.lu',
      replyTo: request.email,
      subject: '[Portfolio] ' + request.subject,
      body: expect.stringContaining(request.message),
    })
  })

  it.each([
    { email: 'invalid' }, { email: 'user@example.org,extra@example.org' },
    { name: '  ' }, { subject: 'hello\nBcc: extra@example.org' },
    { message: '  ' }, { message: 'a'.repeat(4001) }, { website: 'bot' },
    { idempotencyKey: '' },
  ])('rejects invalid submissions before sending (%#)', changes => {
    const { post, sendEmail } = service()
    expect(post(payload(changes)).success).toBe(false)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('rejects malformed, oversized or non-text requests before sending', () => {
    const { post, sendEmail } = service()
    for (const result of [post('{'), post('null'), post(payload(), 'application/json'), post(' '.repeat(12001))]) {
      expect(result.error.code).toBe('INVALID_INPUT')
    }
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('does not send if a recipient is missing or the quota cannot cover both', () => {
    for (const { post, sendEmail } of [service(''), service('owner@example.org', 1)]) {
      expect(post(payload()).success).toBe(false)
      expect(sendEmail).not.toHaveBeenCalled()
    }
  })

  it('releases the lock after a mail failure and allows a retry', () => {
    const { post, sendEmail, releaseLock } = service()
    sendEmail.mockImplementationOnce(() => { throw new Error('Mail service offline') })
    expect(post(payload()).success).toBe(false)
    expect(releaseLock).toHaveBeenCalledOnce()
    expect(post(payload()).success).toBe(true)
  })

  it('requires a matching positive confirmation and handles lost responses', async () => {
    vi.stubEnv('VITE_BOOKING_API_URL', 'https://example.org/exec')
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ success: true, data: { status: 'sent', requestId: 'other' } }))
      .mockRejectedValueOnce(new Error('Network failed'))
    vi.stubGlobal('fetch', fetch)
    const { sendContact } = await import('./contactApi')
    expect(await sendContact(request)).toBe('failed')
    expect(await sendContact(request)).toBe('failed')
  })
})

describe('Public booking service', () => {
  const day = new Date(Date.now() + 3 * 86400000)
  while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() + 1)
  const date = day.toISOString().slice(0, 10)
  const selection = { date, meetingTypeId: 'technical-discussion', timezone: 'Europe/Luxembourg' }
  const availability = JSON.stringify({ action: 'availability', ...selection })
  const start = date + 'T09:00:00.000Z'
  const submit = (changes = {}) => JSON.stringify({
    action: 'submit',
    request: { ...request, ...selection, start, consent: true, description: 'Topic <one>', language: 'fr', ...changes },
  })

  it.each([
    { consent: 'false' }, { date: '2026-02-31' }, { start: 'invalid' }, { timezone: 'Invalid/Zone' },
    { subject: ' ' }, { name: 'Line\nbreak' }, { meetingTypeId: 'unknown' }, { idempotencyKey: '-'.repeat(36) },
  ])('validates booking details before calendar access (%#)', changes => {
    const { post, getEvents, createEvent } = service()
    expect(post(submit(changes)).error.code).toBe('INVALID_INPUT')
    expect(getEvents).not.toHaveBeenCalled()
    expect(createEvent).not.toHaveBeenCalled()
  })

  it('keeps the calendar settings and meeting durations aligned with Apps Script', () => {
    const { ownerTimezone, ...rules } = bookingConfig
    const server = runInNewContext(source + '\nBOOKING_CONFIG')
    expect(server).toMatchObject({ ...rules, timezone: ownerTimezone })
    expect(server.meetingTypes).toEqual(Object.fromEntries(
      meetingTypes.filter(item => item.enabled).map(item => [item.id, item.durationMinutes]),
    ))
  })

  it('includes the exact notice boundary but rejects the preceding minute', () => {
    vi.useFakeTimers()
    vi.setSystemTime(Date.parse(start) - 24 * 3600000)
    expect(service().post(availability).data[0].start).toBe(start)
    vi.advanceTimersByTime(60000)
    expect(service().post(availability).data[0].start).toBe(date + 'T09:30:00.000Z')
  })

  it('excludes overlaps and the buffer, allowing a meeting exactly 15 minutes later', () => {
    const { getEvents, post } = service()
    getEvents.mockReturnValue([{ getStartTime: () => new Date(date + 'T09:15Z'), getEndTime: () => new Date(date + 'T09:45Z') }])
    expect(post(availability).data[0].start).toBe(date + 'T10:00:00.000Z')
  })

  it('rejects malformed or reversed time slots without claiming the service is unconfigured', async () => {
    vi.stubEnv('VITE_BOOKING_API_URL', 'https://example.org/exec')
    const { getAvailableSlots } = await import('../booking/services/bookingApi')
    for (const data of [null, {}, [null], [{ start, end: start }], [{ start, end: 'invalid' }]]) {
      vi.stubGlobal('fetch', async () => Response.json({ success: true, data }))
      expect(await getAvailableSlots(date, selection.meetingTypeId, selection.timezone))
        .toEqual({ success: false, error: { code: 'SERVICE_UNAVAILABLE' } })
    }
  })

  it('rechecks the live calendar under lock, including the buffer', () => {
    const { post, getEvents, createEvent } = service()
    expect(post(availability).data[0].start).toBe(start)
    post(availability)
    expect(getEvents).toHaveBeenCalledOnce()
    getEvents.mockReturnValue([{ getStartTime: () => new Date(date + 'T09:40Z'), getEndTime: () => new Date(date + 'T10:00Z') }])
    expect(post(submit()).error.code).toBe('SLOT_UNAVAILABLE')
    expect(createEvent).not.toHaveBeenCalled()
  })

  it('removes the empty event when privacy cannot be set', () => {
    const { post, sendEmail, event } = service()
    event.setVisibility.mockImplementationOnce(() => { throw new Error('Calendar unavailable') })
    expect(post(submit()).error.code).toBe('CALENDAR_ERROR')
    expect(event.deleteEvent).toHaveBeenCalledOnce()
    expect(event.setTitle).not.toHaveBeenCalled()
    expect(event.setDescription).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it.each([true, false])('keeps confirmations private, rate limited and consistent on retry (mail %s)', sent => {
    const { post, sendEmail, event, createEvent, cache } = service('owner@example.org', sent ? 2 : 0)
    const result = post(submit())
    expect(result.data).toMatchObject({ status: 'approved', notificationsSent: sent })
    expect(post(submit())).toEqual(result)
    expect(post(submit({ subject: 'Changed' })).error.code).toBe('INVALID_INPUT')
    expect(post(submit({ idempotencyKey: crypto.randomUUID() })).error.code).toBe('RATE_LIMITED')
    expect(createEvent).toHaveBeenCalledOnce()
    expect(event.setVisibility).toHaveBeenCalledWith('private')
    expect(event.setDescription).toHaveBeenCalledWith(expect.stringContaining('Topic &lt;one&gt;'))
    expect(sendEmail).toHaveBeenCalledTimes(sent ? 2 : 0)
    expect(JSON.stringify([...cache])).not.toContain(request.email)
  })
})
