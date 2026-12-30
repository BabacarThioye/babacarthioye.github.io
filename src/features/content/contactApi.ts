import { postToAppsScript } from '../../lib/appsScript'

export interface ContactRequest {
  name: string
  email: string
  subject: string
  message: string
  website: string
  idempotencyKey: string
}

type Receipt = { status: string; requestId: string }

export async function sendContact(request: ContactRequest) {
  const result = await postToAppsScript<Receipt>({ action: 'contact', request })
  if (result.success) {
    return result.data.status === 'sent' && result.data.requestId === request.idempotencyKey ? 'sent' : 'failed'
  }
  switch (result.error.code) {
    case 'CONTACT_NOT_CONFIGURED': return 'unavailable'
    case 'RATE_LIMITED': return 'rateLimited'
    case 'INVALID_INPUT': return 'invalid'
    default: return 'failed'
  }
}

export type ContactStatus = 'idle' | 'sending' | Awaited<ReturnType<typeof sendContact>>
