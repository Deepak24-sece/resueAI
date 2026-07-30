"""Quick test for the /send-alert endpoint."""
import requests, json

url = "http://localhost:5000/send-alert"
payload = {
    "patientId": "PAT000001",
    "latitude": 11.0168,
    "longitude": 76.9558,
    "staffName": "Dr. Kumar",
    "staffPhone": "+919876543210"
}

resp = requests.post(url, json=payload)
print(f"Status Code: {resp.status_code}")
print(json.dumps(resp.json(), indent=2))
