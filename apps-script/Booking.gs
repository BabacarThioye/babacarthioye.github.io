function createConfirmedBooking_(request) {
  if (!validBooking_(request)) return fail_('INVALID_INPUT', 'Invalid booking details.');
  var owner = ownerEmail_();
  if (!isEmail_(owner)) return fail_('BOOKING_NOT_CONFIGURED', 'Booking is unavailable.');

  var cache = CacheService.getScriptCache();
  var senderKey = 'booking:sender:' + digest_(request.email.toLowerCase());
  var key = 'booking:sent:' + request.idempotencyKey;
  var fingerprint = digest_(JSON.stringify(request));
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return fail_('BUSY', 'Please try again shortly.');
  try {
    var previous = cache.get(key);
    if (previous) {
      var saved = JSON.parse(previous);
      return saved.fingerprint === fingerprint ? saved.result : fail_('INVALID_INPUT', 'Request mismatch.');
    }
    if (cache.get(senderKey) || cache.get('booking:cooldown')) {
      return fail_('RATE_LIMITED', 'Please wait before booking again.');
    }

    var slot = generateSlots_(request.date, request.meetingTypeId).find(function(candidate) {
      return candidate.start.toISOString() === request.start;
    });
    if (!slot) return fail_('SLOT_UNAVAILABLE', 'This time is no longer available.');

    var requestId = Utilities.getUuid();
    var description = [
      'Booking reference: ' + requestId, 'Meeting type: ' + request.meetingTypeId,
      'Visitor: ' + request.name + ' (' + request.email + ')',
      request.organization && 'Organization: ' + request.organization,
      'Timezone: ' + request.timezone, 'Description: ' + request.description,
    ].filter(Boolean).join('\n');
    // Apply privacy before writing any visitor details.
    var event = confirmedCalendar_().createEvent('Portfolio meeting', slot.start, slot.end);
    try {
      event.setVisibility(CalendarApp.Visibility.PRIVATE);
      event.setTitle(request.subject);
      event.setDescription(description.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    } catch (_) {
      event.deleteEvent();
      return fail_('CALENDAR_ERROR', 'Could not save this meeting.');
    }
    cache.remove('busy:' + request.date);
    cache.put(senderKey, '1', 60);
    cache.put('booking:cooldown', '1', 5);

    var result = { success: true, data: { requestId: requestId, status: 'approved', notificationsSent: false } };
    try {
      if (MailApp.getRemainingDailyQuota() >= 2) {
        notifyBookingConfirmed_(requestId, request, owner);
        result.data.notificationsSent = true;
      }
    } catch (_) { console.error('Booking notification failed.'); }
    cache.put(key, JSON.stringify({ fingerprint: fingerprint, result: result }), 21600);
    return result;
  } finally { lock.releaseLock(); }
}

