import { postToAppsScript, serviceError } from '../../../lib/appsScript'
import type { BookingConfirmation, BookingRequest, TimeSlot } from '../types/booking'

export async function getAvailableSlots(date: string, meetingTypeId: string, timezone: string) {
  const result = await postToAppsScript<TimeSlot[]>({ action: 'availability', date, meetingTypeId, timezone })
  if (!result.success) return result
  const valid = Array.isArray(result.data) && result.data.every(slot =>
    typeof slot?.start === 'string' && typeof slot.end === 'string' && Date.parse(slot.start) < Date.parse(slot.end))
  return valid ? result : serviceError()
}

export async function submitBooking(request: BookingRequest) {
  const result = await postToAppsScript<BookingConfirmation>({ action: 'submit', request })
  if (!result.success) return result
  const { status, requestId } = result.data
  return status === 'approved' && typeof requestId === 'string' && requestId.trim() ? result : serviceError()
}
