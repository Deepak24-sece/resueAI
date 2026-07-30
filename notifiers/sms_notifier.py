import os
import uuid
import time
import requests
from .base_notifier import BaseNotifier


class SMSNotifier(BaseNotifier):
    """Send SMS notifications via Twilio, Fast2SMS API, or Mock mode."""

    def __init__(self):
        self.account_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
        self.auth_token = os.getenv("TWILIO_AUTH_TOKEN", "")
        self.from_number = os.getenv("TWILIO_PHONE_NUMBER", "")
        self.fast2sms_key = os.getenv("FAST2SMS_API_KEY", "")
        
        # Enable mock mode if explicitly configured or missing all real SMS credentials
        mock_env = os.getenv("SMS_MOCK_MODE", "").lower()
        if mock_env == "true":
            self.mock_mode = True
        elif mock_env == "false":
            self.mock_mode = False
        else:
            has_twilio = bool(self.account_sid and self.auth_token and self.from_number)
            has_fast2sms = bool(self.fast2sms_key)
            self.mock_mode = not (has_twilio or has_fast2sms)

    @property
    def channel_name(self) -> str:
        return "SMS"

    def send(self, to: str, message: str, latitude: float = None, longitude: float = None) -> dict:
        """Send alert via SMS (Twilio or mock mode)."""
        recipient = to.strip()
        if not recipient.startswith("+"):
            recipient = "+" + recipient

        # Ensure location link is present in message if coords provided and not already in text
        sms_text = message
        if latitude is not None and longitude is not None:
            maps_url = f"https://maps.google.com/?q={latitude},{longitude}"
            if maps_url not in sms_text:
                sms_text += f"\n\nLive Location:\n{maps_url}"

        if self.mock_mode:
            return self._send_mock(recipient, sms_text)

        if self.fast2sms_key:
            return self._send_fast2sms(recipient, sms_text)

        return self._send_twilio(recipient, sms_text)

    def _send_mock(self, to: str, message: str) -> dict:
        """Simulate SMS delivery (mock mode)."""
        time.sleep(0.3)
        return {
            "success": True,
            "message_id": f"SM{uuid.uuid4().hex[:32]}",
            "channel": "SMS (Mock)",
            "error": "Mock Mode - No real SMS API key configured in .env",
        }

    def _send_fast2sms(self, to: str, message: str) -> dict:
        """Send real SMS in India via Fast2SMS REST API."""
        url = "https://www.fast2sms.com/dev/bulkV2"
        digits = to.replace("+", "").replace(" ", "").replace("-", "")
        # Remove country code 91 if 12 digits starting with 91
        if len(digits) == 12 and digits.startswith("91"):
            digits = digits[2:]

        headers = {
            "authorization": self.fast2sms_key,
            "Content-Type": "application/json"
        }
        payload = {
            "route": "q",
            "message": message,
            "language": "english",
            "flash": 0,
            "numbers": digits
        }
        try:
            resp = requests.post(url, json=payload, headers=headers, timeout=10)
            resp_json = resp.json()
            if resp.status_code == 200 and resp_json.get("return") is True:
                request_id = resp_json.get("request_id", uuid.uuid4().hex[:12])
                return {
                    "success": True,
                    "message_id": f"F2S-{request_id}",
                    "channel": "SMS (Fast2SMS)",
                    "error": None,
                }
            else:
                error_msg = resp_json.get("message", [resp.text])[0] if isinstance(resp_json.get("message"), list) else resp_json.get("message", resp.text)
                return {
                    "success": False,
                    "message_id": None,
                    "channel": "SMS (Fast2SMS)",
                    "error": f"Fast2SMS Error: {error_msg}",
                }
        except requests.RequestException as exc:
            return {
                "success": False,
                "message_id": None,
                "channel": "SMS (Fast2SMS)",
                "error": f"Fast2SMS Network Error: {str(exc)}",
            }

    def _send_twilio(self, to: str, message: str) -> dict:
        """Send real SMS via Twilio REST API."""
        url = f"https://api.twilio.com/2010-04-01/Accounts/{self.account_sid}/Messages.json"
        data = {
            "To": to,
            "From": self.from_number,
            "Body": message,
        }
        try:
            resp = requests.post(
                url,
                data=data,
                auth=(self.account_sid, self.auth_token),
                timeout=10,
            )
            resp_json = resp.json()
            if resp.status_code in (200, 201) and "sid" in resp_json:
                return {
                    "success": True,
                    "message_id": resp_json.get("sid"),
                    "channel": "SMS",
                    "error": None,
                }
            else:
                error_msg = resp_json.get("message", resp.text)
                return {
                    "success": False,
                    "message_id": None,
                    "channel": "SMS",
                    "error": f"Twilio SMS Error: {error_msg}",
                }
        except requests.RequestException as exc:
            return {
                "success": False,
                "message_id": None,
                "channel": "SMS",
                "error": f"SMS Network Error: {str(exc)}",
            }
