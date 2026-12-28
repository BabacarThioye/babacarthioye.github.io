// The existing GitHub Pages variable points to the shared Apps Script web app.
export const appsScriptEndpoint = import.meta.env.VITE_BOOKING_API_URL?.trim() ?? ''

export async function postToAppsScript(payload: Record<string, unknown>) {
  if (!appsScriptEndpoint) throw new Error('Apps Script is not configured')
  const response = await fetch(appsScriptEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error('Apps Script request failed')
  return response.json() as Promise<unknown>
}
