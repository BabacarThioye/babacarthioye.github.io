/** Public Apps Script web-app entry point. Deploy as “execute as me”. */
function doPost(e) {
  try {
    var body = e && e.postData;
    if (!body || !/^text\/plain(?:;|$)/i.test(body.type) || !body.contents || body.contents.length > 12000) {
      return json_(fail_('INVALID_INPUT', 'Request payload is invalid.'));
    }
    var payload;
    try { payload = JSON.parse(body.contents); } catch (_) { payload = null; }
    if (!payload || typeof payload !== 'object') return json_(fail_('INVALID_INPUT', 'Invalid JSON.'));
    if (payload.action === 'contact') return json_(sendContact_(payload.request));
    var result = payload.action === 'availability'
      ? getPublicAvailability_(payload)
      : payload.action === 'submit'
        ? createConfirmedBooking_(payload.request)
        : fail_('INVALID_INPUT', 'Unsupported operation.');
    return json_(result);
  } catch (_) {
    console.error('Portfolio service request failed.');
    return json_(fail_('INTERNAL_ERROR', 'The request could not be processed.'));
  }
}

function doGet() {
  return json_({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function fail_(code, message) { return { success: false, error: { code: code, message: message } }; }
