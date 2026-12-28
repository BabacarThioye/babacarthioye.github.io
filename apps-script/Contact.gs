/** Contact messages use the owner's private Gmail address and university mailbox.
 * Neither recipient is supplied by the visitor. No calendar access is needed.
 */
function sendContact_(request) {
  if (!validSender_(request) || !isText_(request.message, 4000, true) || !isText_(request.subject, 100)) {
    return fail_('INVALID_INPUT', 'Invalid contact details.');
  }

  var owner = (properties_().getProperty('OWNER_EMAIL') || '').trim();
  var university = 'babacar.thioye@uni.lu';
  if (!isEmail_(owner) || owner.toLowerCase() === university) {
    return fail_('CONTACT_NOT_CONFIGURED', 'Check the contact recipients.');
  }

  var sent = { success: true, data: { status: 'sent', requestId: request.idempotencyKey } };
  var cache = CacheService.getScriptCache();
  var sentKey = 'contact:sent:' + request.idempotencyKey;
  var fingerprint = digest_(JSON.stringify([request.name, request.email, request.subject, request.message]));
  var senderKey = 'contact:sender:' + digest_(request.email.toLowerCase());
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return fail_('BUSY', 'Please try again shortly.');
  try {
    var previous = cache.get(sentKey);
    if (previous) return previous === fingerprint ? sent : fail_('INVALID_INPUT', 'Request mismatch.');
    if (cache.get(senderKey) || cache.get('contact:cooldown')) {
      return fail_('RATE_LIMITED', 'Please wait before sending another message.');
    }
    if (MailApp.getRemainingDailyQuota() < 2) {
      return fail_('MAIL_UNAVAILABLE', 'Email service unavailable.');
    }

    MailApp.sendEmail({
      to: [owner, university].join(','),
      replyTo: request.email,
      subject: '[Portfolio] ' + request.subject.trim(),
      body: [
        'Nom : ' + request.name.trim(),
        'E-mail : ' + request.email,
        '',
        request.message.trim(),
      ].join('\n'),
    });
    cache.put(sentKey, fingerprint, 21600);
    cache.put(senderKey, '1', 60);
    cache.put('contact:cooldown', '1', 5);
    return sent;
  } catch (_) {
    return fail_('MAIL_UNAVAILABLE', 'Unable to confirm sending.');
  } finally {
    lock.releaseLock();
  }
}
