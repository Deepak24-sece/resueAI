# TODO: Send Live Location Immediately with Alert

## Plan Overview
Modify the `/send-alert` endpoint to send **both** the text message and the interactive WhatsApp live location pin **in a single call**, instead of sending text first and waiting for webhook confirmation.

## Steps

### Backend (app.py)
- [ ] 1. Modify `send_alert()` to use `notifier.send()` (which sends text + location together) instead of only `_send_text()`
- [ ] 2. Update the response to include `locationMessageId` directly in the alert response
- [ ] 3. Remove the location-sending logic from the `/webhook` endpoint (no longer needed for this flow)
- [ ] 4. Update log entry to indicate both text and location were sent

### Frontend (DoctorDashboard.tsx)
- [ ] 5. No changes needed — the frontend already calls `/send-alert` and shows the result. The response will now include the `locationMessageId` automatically.

