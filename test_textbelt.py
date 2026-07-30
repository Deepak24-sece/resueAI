import requests

url = "https://textbelt.com/text"
payload = {
    "phone": "+919876543210",
    "message": "AGENTVERSE EMERGENCY ALERT: Test message with location https://maps.google.com/?q=12.9716,77.5946",
    "key": "textbelt"
}

resp = requests.post(url, data=payload)
print(resp.status_code)
print(resp.text)
