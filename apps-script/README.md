# Contact and booking service deployment

This directory is a Google Apps Script project. It is deliberately separate
from the static GitHub Pages application: it holds calendar permissions and
never exposes credentials to the browser.

## Setup

1. Create a private Google Calendar for confirmed appointments.
2. Create a standalone Apps Script project owned by the portfolio owner and
   copy the `.gs` files and `appsscript.json` into it.
3. In **Project settings → Script properties**, add:
   - `OWNER_EMAIL`
   - `CONFIRMED_CALENDAR_ID`
4. Review the working-hours configuration in `Config.gs`.
5. Deploy as a Web App, executing as the owner. The public deployment must
   allow anonymous access for the public contact form or public booking.
6. First test the deployment with a non-production calendar. The `doPost`
   endpoint accepts only `text/plain` JSON so the browser request remains a
   simple request; verify browser behaviour from the deployed GitHub Pages
   origin before publishing the endpoint URL.
7. Put the resulting `/exec` URL in the GitHub Pages build environment as
   `VITE_BOOKING_API_URL`. This URL is public configuration, not a secret.

## Contact form

For an existing deployment, update `Code.gs` and add `Contact.gs` in the
same Apps Script project. Keep the existing `Config.gs` and `Validation.gs`
helpers. Check that the `OWNER_EMAIL` script property contains the portfolio
owner’s personal Gmail address. The second recipient is the university
address in `Contact.gs`. The two addresses must be distinct.

In **Deploy → Manage deployments**, edit the active web app, choose a new
version and deploy. Keep the same deployment URL in `VITE_BOOKING_API_URL`.
Publish the frontend after the new script version is active.

The `contact` action sends one plain-text message to both mailboxes with the
visitor’s address as Reply-To. It never schedules a meeting. A positive
response means MailApp accepted the send, not that both inboxes received it.
The script cache limits repeat submissions for 60 seconds per sender and
five seconds globally. It remembers successful request IDs for up to six
hours. Cache entries can expire early. No message bodies are cached.

## Immediate confirmation

The public endpoint confirms a booking immediately. In the same `LockService`
critical section, it rechecks availability and creates the event. It then sends
one confirmation e-mail to the owner and one to the visitor. A conflict returns
`SLOT_UNAVAILABLE` and no event is created.

## Operational limits

Apps Script and MailApp quotas apply. Check `MailApp.getRemainingDailyQuota()`
before bulk operations and use a dedicated test calendar before production.
Confirmed calendar events retain personal information. Define a retention and
deletion policy appropriate for your organisation and legal obligations.

## Security notes

- Calendar IDs and the personal Gmail address remain in Script Properties.
- Public availability only returns slot times; it never returns event details.
- A honeypot, validation, idempotency keys, and `LockService` reduce abuse and
  conflict risks, but no public Apps Script endpoint is a complete anti-bot
  solution. Monitor the endpoint and add an abuse-control layer if needed.
