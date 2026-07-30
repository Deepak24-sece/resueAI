import os
import uuid
import time
import requests
from .base_notifier import BaseNotifier


class WhatsAppNotifier(BaseNotifier):
    """Send notifications through WhatsApp Cloud API or Mock mode."""

    GRAPH_API_URL = "https://graph.facebook.com/v21.0"

    def __init__(self):
        self.access_token = os.getenv("WHATSAPP_ACCESS_TOKEN", "")
        self.phone_number_id = os.getenv("WHATSAPP_PHONE_NUMBER_ID", "")
        self.mock_mode = os.getenv("WHATSAPP_MOCK_MODE", "true").lower() == "true"

    @property
    def channel_name(self) -> str:
        return "WhatsApp"

    def send(self, to: str, message: str, latitude: float = None, longitude: float = None) -> dict:
        """Send alert via WhatsApp API or mock mode."""
        recipient = to.replace("+", "").strip()

        # Mock mode — simulate successful delivery
        if self.mock_mode:
            return self._send_mock(recipient, message, latitude, longitude)

        # Real API mode
        result = {
            "success": False,
            "message_id": None,
            "location_message_id": None,
            "error": None,
        }

        text_result = self._send_text(recipient, message)
        if not text_result["success"]:
            result["error"] = text_result["error"]
            return result

        result["message_id"] = text_result["message_id"]

        if latitude is not None and longitude is not None:
            loc_result = self._send_location(recipient, latitude, longitude)
            result["location_message_id"] = loc_result.get("message_id")
            if not loc_result["success"]:
                result["success"] = True
                result["error"] = f"Location pin failed: {loc_result['error']}"
                return result

        result["success"] = True
        return result

    def _send_mock(self, to: str, message: str, lat: float, lng: float) -> dict:
        """Simulate WhatsApp delivery (mock mode)."""
        time.sleep(0.3)
        return {
            "success": True,
            "message_id": f"wamid.{uuid.uuid4().hex[:20]}",
            "location_message_id": f"wamid.{uuid.uuid4().hex[:20]}",
            "error": None,
        }

    def _headers(self) -> dict:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
        }

    def _send_text(self, to: str, body: str) -> dict:
        """Send a plain text message."""
        url = f"{self.GRAPH_API_URL}/{self.phone_number_id}/messages"
        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "text",
            "text": {"preview_url": True, "body": body},
        }
        return self._post(url, payload)

    def _send_location(self, to: str, lat: float, lng: float) -> dict:
        """Send an interactive location pin."""
        url = f"{self.GRAPH_API_URL}/{self.phone_number_id}/messages"
        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "location",
            "location": {
                "latitude": str(lat),
                "longitude": str(lng),
                "name": "Hospital - Emergency Location",
                "address": "Tap to open in Google Maps",
            },
        }
        return self._post(url, payload)

    def _post(self, url: str, payload: dict) -> dict:
        """Execute a POST request and normalise the response."""
        try:
            resp = requests.post(url, json=payload, headers=self._headers(), timeout=10)
            data = resp.json()

            if resp.status_code in (200, 201) and "messages" in data:
                return {
                    "success": True,
                    "message_id": data["messages"][0].get("id"),
                    "error": None,
                }
            else:
                error_msg = data.get("error", {}).get("message", resp.text)
                return {"success": False, "message_id": None, "error": error_msg}

        except requests.RequestException as exc:
            return {"success": False, "message_id": None, "error": str(exc)}
