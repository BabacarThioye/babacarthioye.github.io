import { appsScriptEndpoint, postToAppsScript } from '../../../lib/appsScript'
import type { ApiResponse, BookingConfirmation, BookingRequest, TimeSlot } from '../types/booking'

const unavailable = <T>(): ApiResponse<T> => ({ success: false, error: { code: 'BOOKING_NOT_CONFIGURED', message: 'The booking service has not been configured yet.' } })

async function request<T>(payload: Record<string, unknown>): Promise<ApiResponse<T>> {
  if (!appsScriptEndpoint) return unavailable<T>()
  try {
    const result = await postToAppsScript(payload) as ApiResponse<T>
    if (typeof result?.success !== 'boolean') throw new Error('Invalid response')
    return result
  } catch {
    return { success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to contact the booking service.' } }
  }
}

export async function getAvailableSlots(date: string, meetingTypeId: string, timezone: string) {
  const result = await request<TimeSlot[]>({ action: 'availability', date, meetingTypeId, timezone })
  if (!result.success) return { ...result, data: [] }
  if (!Array.isArray(result.data) || !result.data.every(slot =>
    typeof slot?.start === 'string' && Number.isFinite(Date.parse(slot.start)))) return unavailable<TimeSlot[]>()
  return result
}

export function submitBooking(requestData: BookingRequest) {
  return request<BookingConfirmation>({ action: 'submit', request: requestData })
}
