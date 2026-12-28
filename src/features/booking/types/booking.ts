import type { Language, LocalizedText } from '../../../app/types'

export interface MeetingType {
  id: string
  title: LocalizedText
  description: LocalizedText
  durationMinutes: number
  enabled: boolean
}

export interface TimeSlot {
  start: string
  end: string
}

export interface BookingRequest {
  meetingTypeId: string
  date: string
  start: string
  timezone: string
  name: string
  email: string
  organization?: string
  subject: string
  description: string
  language: Language
  consent: boolean
  website?: string
  idempotencyKey: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: { code: string; message: string }
}

export interface BookingConfirmation {
  requestId: string
  status: 'approved'
  notificationsSent: boolean
}
