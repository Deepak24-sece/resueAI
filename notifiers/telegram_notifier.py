import os
import requests
from .base_notifier import BaseNotifier


class TelegramNotifier(BaseNotifier):
    """Send emergency notifications and live location via Telegram Bot API (100% Free)."""

    def __init__(self):
        self.bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "")

    @property
    def channel_name(self) -> str:
        return "Telegram"

    def send(self, to: str, message: str, latitude: float = None, longitude: float = None) -> dict:
        """
        Send alert text and live location pin via Telegram.
        'to' can be a Telegram Chat ID, Username, or Phone number.
        """
        if not self.bot_token:
            return {
                "success": False,
                "message_id": None,
                "channel": "Telegram",
                "error": "TELEGRAM_BOT_TOKEN is missing in .env",
            }

        chat_id = to.strip()

        # If it looks like a phone number, try to find the Chat ID
        digits_only = chat_id.replace("+", "").replace(" ", "").replace("-", "")
        
        # Check if it's a phone number (10+ digits)
        if digits_only.isdigit() and len(digits_only) >= 10:
            # Try to find existing chat by getting bot updates
            try:
                url = f"https://api.telegram.org/bot{self.bot_token}/getUpdates"
                resp = requests.get(url, timeout=10)
                data = resp.json()
                
                if data.get("ok") and data.get("result"):
                    # Search for existing chat with this phone number
                    for item in data["result"]:
                        msg = item.get("message") or item.get("edited_message") or {}
                        chat = msg.get("chat", {})
                        
                        # Check if phone number matches in chat
                        first_name = chat.get("first_name", "")
                        last_name = chat.get("last_name", "")
                        username = chat.get("username", "")
                        found_chat_id = chat.get("id")
                        
                        # Check if phone number is in name or username
                        if digits_only in str(first_name) or digits_only in str(username):
                            chat_id = str(found_chat_id)
                            break
                        # Also check with country code
                        if f"91{digits_only}" in str(first_name) or f"91{digits_only}" in str(username):
                            chat_id = str(found_chat_id)
                            break
            except Exception:
                pass

        # Step 1: Send text alert message
        msg_url = f"https://api.telegram.org/bot{self.bot_token}/sendMessage"
        text_payload = {
            "chat_id": chat_id,
            "text": message,
            "disable_web_page_preview": False
        }

        try:
            resp = requests.post(msg_url, json=text_payload, timeout=10)
            data = resp.json()

            if not resp.ok or not data.get("ok"):
                error_msg = data.get("description", resp.text)
                return {
                    "success": False,
                    "message_id": None,
                    "channel": "Telegram",
                    "error": f"Telegram Error: {error_msg}",
                }

            msg_id = data.get("result", {}).get("message_id")

            # Step 2: Send interactive live location pin if GPS coords provided
            loc_msg_id = None
            if latitude is not None and longitude is not None:
                loc_url = f"https://api.telegram.org/bot{self.bot_token}/sendLocation"
                loc_payload = {
                    "chat_id": chat_id,
                    "latitude": latitude,
                    "longitude": longitude
                }
                loc_resp = requests.post(loc_url, json=loc_payload, timeout=10)
                if loc_resp.ok:
                    loc_data = loc_resp.json()
                    loc_msg_id = loc_data.get("result", {}).get("message_id")

            return {
                "success": True,
                "message_id": str(msg_id),
                "location_message_id": str(loc_msg_id) if loc_msg_id else None,
                "channel": "Telegram",
                "error": None,
            }

        except requests.RequestException as exc:
            return {
                "success": False,
                "message_id": None,
                "channel": "Telegram",
                "error": f"Telegram Network Error: {str(exc)}",
            }
