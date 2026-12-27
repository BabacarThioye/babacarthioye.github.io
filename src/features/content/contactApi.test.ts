/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'

const source = ['Config', 'Validation', 'Code', 'Contact']
  .map(file => readFileSync('apps-script/' + file + '.gs', 'utf8')).join('\n')

function service(owner = 'owner@example.org', quota = 20) {
  const cache = new Map<string, string>()
  const sendEmail = vi.fn()
  const releaseLock = vi.fn()
  const doPost = runInNewContext(source + '\ndoPost', {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key: string) => key === 'OWNER_EMAIL' ? owner : null }) },
    CacheService: { getScriptCache: () => ({ get: cache.get.bind(cache), put: cache.set.bind(cache) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock }) },
    MailApp: { sendEmail, getRemainingDailyQuota: () => quota },
    Utilities: { DigestAlgorithm: {}, computeDigest: (_: unknown, email: string) => email, base64EncodeWebSafe: String },
    ContentService: { MimeType: {}, createTextOutput: (json: string) => ({ setMimeType: () => json }) },
  })
  const post = (body: string) => JSON.parse(doPost({ postData: { contents: body } }))
  return { post, sendEmail, releaseLock }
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
