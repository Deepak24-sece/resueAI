import os
from dotenv import load_dotenv

load_dotenv()

from notifiers import TelegramNotifier

notifier = TelegramNotifier()
chat_id = "7397408436"

message = (
    "🚨 AGENTVERSE EMERGENCY ALERT 🚨\n\n"
    "Patient: John Doe (PAT000001)\n"
    "Blood Group: O+\n"
    "Hospital: General Hospital\n"
    "Emergency Staff: On-Duty Doctor\n\n"
    "Please reach the hospital immediately!"
)

print(f"Sending live emergency alert + location pin to Telegram Chat ID {chat_id}...")
res = notifier.send(chat_id, message, latitude=12.9716, longitude=77.5946)
print("Response:", res)
