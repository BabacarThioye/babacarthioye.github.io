import { appsScriptEndpoint, postToAppsScript } from '../../../lib/appsScript'
import type { ApiResponse, BookingConfirmation, BookingRequest, TimeSlot } from '../types/booking'

const unavailable = <T>(): ApiResponse<T> => ({ success: false, error: { code: 'BOOKING_NOT_CONFIGURED', message: 'The booking service has not been configured yet.' } })

async function request<T>(payload: Record<string, unknown>): Promise<ApiResponse<T>> {
  if (!appsScriptEndpoint) return unavailable<T>()
  try {
    return await postToAppsScript(payload) as ApiResponse<T>
  } catch {
    return { success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to contact the booking service.' } }
  }
}

export function getAvailableSlots(date: string, meetingTypeId: string, timezone: string) {
  return request<TimeSlot[]>({ action: 'availability', date, meetingTypeId, timezone })
}

export function submitBooking(requestData: BookingRequest) {
  return request<BookingConfirmation>({ action: 'submit', request: requestData })
}
