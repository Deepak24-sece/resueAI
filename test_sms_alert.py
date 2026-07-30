import os
import sys
from dotenv import load_dotenv

load_dotenv()

from notifiers import SMSNotifier, WhatsAppNotifier

def test_sms_notifier():
    print("\n--- Testing SMSNotifier ---")
    notifier = SMSNotifier()
    print(f"Channel Name: {notifier.channel_name}")
    print(f"Mock Mode: {notifier.mock_mode}")

    res = notifier.send(
        to="+919876543210",
        message="EMERGENCY ALERT: Patient John Doe requires immediate assistance.",
        latitude=12.9716,
        longitude=77.5946
    )
    print(f"SMS Send Result: {res}")
    assert res["success"] is True
    assert "SM" in res["message_id"]
    print("SMSNotifier test PASSED.")

def test_whatsapp_fallback():
    print("\n--- Testing WhatsApp -> SMS Fallback ---")
    wa_notifier = WhatsAppNotifier()
    # Force real API mode to simulate token error if token is expired
    wa_notifier.mock_mode = False
    
    wa_res = wa_notifier.send(
        to="919876543210",
        message="Test alert",
        latitude=12.9716,
        longitude=77.5946
    )
    print(f"WhatsApp Attempt Result: {wa_res}")

    if not wa_res["success"]:
        print(f"WhatsApp failed as expected ({wa_res['error']}). Triggering SMS fallback...")
        sms_notifier = SMSNotifier()
        sms_res = sms_notifier.send(
            to="+919876543210",
            message="Test alert fallback",
            latitude=12.9716,
            longitude=77.5946
        )
        print(f"SMS Fallback Result: {sms_res}")
        assert sms_res["success"] is True
        print("Fallback to SMS successful!")
    else:
        print("WhatsApp succeeded (or token active).")


if __name__ == "__main__":
    test_sms_notifier()
    test_whatsapp_fallback()
