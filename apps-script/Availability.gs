function getPublicAvailability_(input) {
  if (!validSelection_(input)) return fail_('INVALID_INPUT', 'Invalid availability request.');
  var slots = generateSlots_(input.date, input.meetingTypeId, true);
  return { success: true, data: slots.map(function(slot) { return { start: slot.start.toISOString(), end: slot.end.toISOString() }; }) };
}

function ownerDate_(dateText, timeText) {
  return Utilities.parseDate(dateText + ' ' + timeText, BOOKING_CONFIG.timezone, 'yyyy-MM-dd HH:mm');
}

function generateSlots_(dateText, meetingTypeId, allowCache) {
  var duration = BOOKING_CONFIG.meetingTypes[meetingTypeId];
  var day = ownerDate_(dateText, '00:00');
  var weekday = Number(Utilities.formatDate(day, BOOKING_CONFIG.timezone, 'u'));
  var now = new Date();
  var latest = new Date(now.getTime() + BOOKING_CONFIG.maximumBookingDays * 86400000);
  if (BOOKING_CONFIG.workingDays.indexOf(weekday) < 0 || BOOKING_CONFIG.disabledDates.indexOf(dateText) >= 0 || day > latest) return [];
  if (dateText < Utilities.formatDate(now, BOOKING_CONFIG.timezone, 'yyyy-MM-dd')) return [];
  var busy = busyIntervals_(dateText, day, allowCache);
  if (busy.length >= BOOKING_CONFIG.maximumMeetingsPerDay) return [];
  var buffer = BOOKING_CONFIG.bufferMinutes * 60000;

  var start = ownerDate_(dateText, BOOKING_CONFIG.workingHours.start);
  var end = ownerDate_(dateText, BOOKING_CONFIG.workingHours.end);
  var lunchStart = ownerDate_(dateText, BOOKING_CONFIG.lunchBreak.start);
  var lunchEnd = ownerDate_(dateText, BOOKING_CONFIG.lunchBreak.end);
  var slots = [];
  for (var cursor = new Date(start); cursor.getTime() + duration * 60000 <= end.getTime(); cursor = new Date(cursor.getTime() + BOOKING_CONFIG.slotIntervalMinutes * 60000)) {
    var slotEnd = new Date(cursor.getTime() + duration * 60000);
    if (cursor < lunchEnd && slotEnd > lunchStart) continue;
    if (cursor.getTime() < now.getTime() + BOOKING_CONFIG.minimumNoticeHours * 3600000) continue;
    if (busy.some(function(interval) {
      return cursor.getTime() < interval[1] + buffer && slotEnd.getTime() > interval[0] - buffer;
    })) continue;
    slots.push({ start: cursor, end: slotEnd });
  }
  return slots;
}

// One calendar read for the whole working day. Confirmation always reads live data.
function busyIntervals_(dateText, day, allowCache) {
  var key = 'busy:' + dateText;
  var cache = CacheService.getScriptCache();
  var cached = allowCache && cache.get(key);
  if (cached) return JSON.parse(cached);
  var tomorrow = new Date(day);
  tomorrow.setDate(day.getDate() + 1);
  var events = confirmedCalendar_().getEvents(day, tomorrow);
  var intervals = events.slice(0, BOOKING_CONFIG.maximumMeetingsPerDay).map(function(event) {
    return [event.getStartTime().getTime(), event.getEndTime().getTime()];
  });
  if (allowCache) cache.put(key, JSON.stringify(intervals), 30);
  return intervals;
}
