import { appsScriptEndpoint, postToAppsScript } from '../../lib/appsScript'

export interface ContactRequest {
  name: string
  email: string
  subject: string
  message: string
  website: string
  idempotencyKey: string
}

type ContactResponse = {
  success?: boolean
  data?: { status?: string; requestId?: string }
  error?: { code?: string }
}

export async function sendContact(request: ContactRequest) {
  if (!appsScriptEndpoint) return 'unavailable'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const result = await postToAppsScript({ action: 'contact', request }, controller.signal) as ContactResponse
    if (result?.success === true && result.data?.status === 'sent' &&
        result.data.requestId === request.idempotencyKey) return 'sent'
    switch (result?.error?.code) {
      case 'CONTACT_NOT_CONFIGURED': return 'unavailable'
      case 'RATE_LIMITED': return 'rateLimited'
      case 'INVALID_INPUT': return 'invalid'
      default: return 'failed'
    }
  } catch {
    return 'failed'
  } finally {
    clearTimeout(timer)
  }
}

export type ContactStatus = 'idle' | 'sending' | Awaited<ReturnType<typeof sendContact>>
