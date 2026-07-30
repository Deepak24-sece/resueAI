import os
import requests
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("FAST2SMS_API_KEY")
print(f"API Key: {api_key[:10]}...")

phone = "9876543210"
message = "Emergency Alert Live Location: https://maps.google.com/?q=12.9716,77.5946"

# Test 1: POST route "otp"
url = "https://www.fast2sms.com/dev/bulkV2"
headers = {
    "authorization": api_key,
    "Content-Type": "application/json"
}

routes_to_test = [
    {"route": "otp", "variables_values": "123456", "numbers": phone},
    {"route": "q", "message": message, "language": "english", "flash": 0, "numbers": phone},
    {"route": "dlt", "sender_id": "FSTSMS", "message": message, "numbers": phone},
]

for payload in routes_to_test:
    r_name = payload.get("route")
    print(f"\n--- Testing Route: {r_name} ---")
    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=10)
        print(f"Status Code: {resp.status_code}")
        print(f"Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")
