import requests

bot_token = "8882260130:AAGKhG9hPtz9781HRsXR2DuZNYsst98ovpE"
url = f"https://api.telegram.org/bot{bot_token}/getUpdates"

try:
    resp = requests.get(url, timeout=10)
    data = resp.json()
    print("Updates Data:", data)
    if data.get("ok") and data.get("result"):
        for item in data["result"]:
            msg = item.get("message") or item.get("edited_message") or {}
            chat = msg.get("chat", {})
            print(f"\nFound Chat ID: {chat.get('id')} ({chat.get('first_name')} {chat.get('last_name', '')} @{chat.get('username')})")
    else:
        print("\nNo messages received yet. Please open t.me/MedicalEmergency123_bot on Telegram and click START!")
except Exception as e:
    print("Error:", e)
