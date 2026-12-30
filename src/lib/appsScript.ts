// The existing GitHub Pages variable points to the shared Apps Script web app.
export const appsScriptEndpoint = import.meta.env.VITE_BOOKING_API_URL?.trim() ?? ''

type ResponseData<T> = { success: true; data: T } | { success: false; error: { code: string } }

export function serviceError(code = 'SERVICE_UNAVAILABLE') {
  return { success: false as const, error: { code } }
}

export async function postToAppsScript<T>(payload: Record<string, unknown>): Promise<ResponseData<T>> {
  if (!appsScriptEndpoint) return serviceError(payload.action === 'contact' ? 'CONTACT_NOT_CONFIGURED' : 'BOOKING_NOT_CONFIGURED')
  try {
    const response = await fetch(appsScriptEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) return serviceError()
    const result = await response.json()
    if (result?.success === true && result.data != null) return { success: true, data: result.data }
    return serviceError(result?.success === false && typeof result.error?.code === 'string' ? result.error.code : undefined)
  } catch {
    return serviceError()
  }
}
