function isEmail_(value) {
  if (typeof value !== 'string' || value.length > 254 || /[\s,;:<>"\\()\[\]\x00-\x1f\x7f]/.test(value)) return false;
  var parts = value.split('@');
  return parts.length === 2 && parts[0].length <= 64 && /^[^.]+(\.[^.]+)*$/.test(parts[0]) &&
    /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(parts[1]);
}

function isText_(value, limit, multiline) {
  return typeof value === 'string' && value.length <= limit && !!value.trim() &&
    !(multiline ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f\u2028\u2029]/).test(value);
}

function validSender_(request) {
  return request && !request.website && isText_(request.name, 100) && isEmail_(request.email) &&
    typeof request.idempotencyKey === 'string' &&
    /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(request.idempotencyKey);
}

function validSelection_(input) {
  if (!input || typeof input.meetingTypeId !== 'string' ||
      !Object.prototype.hasOwnProperty.call(BOOKING_CONFIG.meetingTypes, input.meetingTypeId) ||
      typeof input.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
      !isText_(input.timezone, 80) || !/^[a-zA-Z0-9_+/-]+$/.test(input.timezone)) return false;
  var date = new Date(input.date + 'T00:00:00Z');
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== input.date) return false;
  try {
    if (typeof Intl !== 'undefined') new Intl.DateTimeFormat('en', { timeZone: input.timezone });
    Utilities.formatDate(date, input.timezone, 'yyyy-MM-dd');
    return true;
  } catch (_) { return false; }
}

function validBooking_(request) {
  return validSender_(request) && validSelection_(request) && request.consent === true &&
    ['en', 'fr'].indexOf(request.language) >= 0 &&
    typeof request.start === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/.test(request.start) &&
    isText_(request.subject, 160) && isText_(request.description, 2000, true) &&
    (typeof request.organization === 'undefined' || request.organization === '' || isText_(request.organization, 120));
}
