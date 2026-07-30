import os
from dotenv import load_dotenv

load_dotenv()

from notifiers import SMSNotifier

def test_sms_only():
    print("\n--- Testing Direct SMS Sending Only ---")
    notifier = SMSNotifier()
    
    patient_name = "Jane Doe"
    contact_phone = "+919876543210"
    lat, lng = 12.9716, 77.5946
    maps_url = f"https://maps.google.com/?q={lat},{lng}"
    
    message = (
        "AGENTVERSE EMERGENCY ALERT\n\n"
        f"Patient: {patient_name}\n"
        "Patient ID: PAT000001\n"
        "Blood Group: O+\n\n"
        "Hospital: General Hospital\n\n"
        "Emergency Staff: On-Duty Doctor\n"
        "Staff Contact: N/A\n\n"
        f"Live Location:\n{maps_url}\n\n"
        "Please reach the hospital immediately."
    )
    
    result = notifier.send(contact_phone, message, latitude=lat, longitude=lng)
    print(f"Result: {result}")
    assert result["success"] is True
    assert result["channel"] == "SMS"
    print("Direct SMS sending test PASSED.")

if __name__ == "__main__":
    test_sms_only()
