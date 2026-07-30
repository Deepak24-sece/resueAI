import os
import requests
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("FAST2SMS_API_KEY")
phone = "9876543210"

url = f"https://www.fast2sms.com/dev/bulkV2?authorization={api_key}&route=q&message=TestMessage&language=english&flash=0&numbers={phone}"
print("--- Testing GET URL ---")
resp = requests.get(url)
print(resp.status_code)
print(resp.text)
