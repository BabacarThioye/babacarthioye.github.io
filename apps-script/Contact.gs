/** Contact messages use the owner's private Gmail address and university mailbox.
 * Neither recipient is supplied by the visitor. No calendar access is needed.
 */
function sendContact_(request) {
  if (!request || request.website ||
      typeof request.name !== 'string' || !request.name.trim() || request.name.length > 100 ||
      /[\x00-\x1f\x7f]/.test(request.name) ||
      !isEmail_(request.email) || /[,;:<>"\\\x00-\x1f\x7f]/.test(request.email) ||
      typeof request.message !== 'string' || !request.message.trim() || request.message.length > 4000 ||
      typeof request.subject !== 'string' || !request.subject.trim() || request.subject.length > 100 ||
      /[\x00-\x1f\x7f]/.test(request.subject) ||
      typeof request.idempotencyKey !== 'string' ||
      !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(request.idempotencyKey)) {
    return fail_('INVALID_INPUT', 'Invalid contact details.');
  }

  var owner = (properties_().getProperty('OWNER_EMAIL') || '').trim();
  var university = 'babacar.thioye@uni.lu';
  if (!isEmail_(owner) || /[,;<>]/.test(owner) || owner.toLowerCase() === university) {
    return fail_('CONTACT_NOT_CONFIGURED', 'Check the contact recipients.');
  }

  var sent = { success: true, data: { status: 'sent', requestId: request.idempotencyKey } };
  var cache = CacheService.getScriptCache();
  var sentKey = 'contact:sent:' + request.idempotencyKey;
  var senderKey = 'contact:sender:' + Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, request.email.toLowerCase())
  );
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return fail_('BUSY', 'Please try again shortly.');
  try {
    if (cache.get(sentKey)) return sent;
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
    cache.put(sentKey, '1', 21600);
    cache.put(senderKey, '1', 60);
    cache.put('contact:cooldown', '1', 5);
    return sent;
  } catch (_) {
    return fail_('MAIL_UNAVAILABLE', 'Unable to confirm sending.');
  } finally {
    lock.releaseLock();
  }
}
