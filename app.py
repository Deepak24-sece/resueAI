import os
import json
import base64
import uuid
import pandas as pd
from datetime import datetime, timezone
from urllib.parse import quote
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from notifiers import WhatsAppNotifier, SMSNotifier, TelegramNotifier

load_dotenv()

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "frontend", "dist") if os.path.exists(os.path.join(os.path.dirname(__file__), "frontend", "dist")) else os.path.join(os.path.dirname(__file__), "frontend")
app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

DATA_PATH    = os.path.join(os.path.dirname(__file__), "data", "patients.csv")
LOG_PATH     = os.path.join(os.path.dirname(__file__), "logs", "notification_logs.json")
FACES_DIR    = os.path.join(os.path.dirname(__file__), "data", "faces")
RECORDS_DIR  = os.path.join(os.path.dirname(__file__), "data", "records")

os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)
os.makedirs(FACES_DIR, exist_ok=True)
os.makedirs(RECORDS_DIR, exist_ok=True)

if not os.path.exists(LOG_PATH):
    with open(LOG_PATH, "w") as f:
        json.dump([], f)


# ------------------------------------------------------------------ #
#  Helpers                                                            #
# ------------------------------------------------------------------ #

def load_patients():
    return pd.read_csv(DATA_PATH, dtype=str).fillna("")


def find_patient(patient_id):
    df = load_patients()
    match = df[df["patientId"] == patient_id]
    return None if match.empty else match.iloc[0].to_dict()


def next_patient_id():
    df = load_patients()
    if df.empty:
        return "PAT000001"
    ids = df["patientId"].str.extract(r"(\d+)")[0].dropna().astype(int)
    return f"PAT{(ids.max() + 1):06d}"


def save_face_image(patient_id, b64_image):
    header, data = b64_image.split(",", 1) if "," in b64_image else ("", b64_image)
    img_bytes = base64.b64decode(data)
    path = os.path.join(FACES_DIR, f"{patient_id}.jpg")
    with open(path, "wb") as f:
        f.write(img_bytes)
    return path


def save_medical_records(patient_id, files_b64):
    """Save list of {name, data} base64 files to data/records/<patientId>/"""
    folder = os.path.join(RECORDS_DIR, patient_id)
    os.makedirs(folder, exist_ok=True)
    saved = []
    for item in files_b64:
        fname = item.get("name", "record.pdf")
        data  = item.get("data", "")
        if "," in data:
            data = data.split(",", 1)[1]
        try:
            file_bytes = base64.b64decode(data)
            fpath = os.path.join(folder, fname)
            with open(fpath, "wb") as f:
                f.write(file_bytes)
            saved.append(fname)
        except Exception:
            pass
    return saved


def match_face(query_b64):
    try:
        import cv2
        import numpy as np

        header, data = query_b64.split(",", 1) if "," in query_b64 else ("", query_b64)
        img_bytes = base64.b64decode(data)
        nparr = np.frombuffer(img_bytes, np.uint8)
        query_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        query_img = cv2.resize(query_img, (100, 100))
        query_hist = cv2.calcHist([query_img], [0,1,2], None, [8,8,8], [0,256,0,256,0,256])
        cv2.normalize(query_hist, query_hist)

        best_score = -1
        best_patient_id = None

        for fname in os.listdir(FACES_DIR):
            if not fname.endswith(".jpg"):
                continue
            pid = fname.replace(".jpg", "")
            stored_img = cv2.imread(os.path.join(FACES_DIR, fname))
            if stored_img is None:
                continue
            stored_img = cv2.resize(stored_img, (100, 100))
            stored_hist = cv2.calcHist([stored_img], [0,1,2], None, [8,8,8], [0,256,0,256,0,256])
            cv2.normalize(stored_hist, stored_hist)
            score = cv2.compareHist(query_hist, stored_hist, cv2.HISTCMP_CORREL)
            if score > best_score:
                best_score = score
                best_patient_id = pid

        if best_score > 0.70 and best_patient_id:
            return find_patient(best_patient_id)
        return None

    except ImportError:
        return None


def build_message(patient, staff_name, staff_phone, hospital, lat, lng):
    maps_url = f"https://maps.google.com/?q={lat},{lng}"
    return (
        "AGENTVERSE EMERGENCY ALERT\n\n"
        f"Patient: {patient['fullName']}\n"
        f"Patient ID: {patient['patientId']}\n"
        f"Blood Group: {patient['bloodGroup']}\n\n"
        f"Hospital: {hospital}\n\n"
        f"Emergency Staff: {staff_name}\n"
        f"Staff Contact: {staff_phone}\n\n"
        f"Live Location:\n{maps_url}\n\n"
        "Please reach the hospital immediately."
    )


def append_log(entry):
    logs = []
    if os.path.exists(LOG_PATH):
        with open(LOG_PATH, "r") as f:
            try:
                logs = json.load(f)
            except json.JSONDecodeError:
                logs = []
    logs.append(entry)
    with open(LOG_PATH, "w") as f:
        json.dump(logs, f, indent=2)

def update_log_by_message_id(message_id: str, updates: dict) -> bool:
    """Find a log entry by `messageId` and update it in-place. Returns True if updated."""
    if not os.path.exists(LOG_PATH):
        return False
    try:
        with open(LOG_PATH, "r") as f:
            logs = json.load(f)
    except json.JSONDecodeError:
        logs = []

    updated = False
    for i, entry in enumerate(logs):
        if entry.get("messageId") == message_id or entry.get("messageId") == f"{message_id}":
            logs[i].update(updates)
            updated = True
            break

    if updated:
        with open(LOG_PATH, "w") as f:
            json.dump(logs, f, indent=2)

    return updated


# ------------------------------------------------------------------ #
#  Routes                                                             #
# ------------------------------------------------------------------ #

@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/patients", methods=["GET"])
def get_patients():
    df = load_patients()
    return jsonify({"patients": df[["patientId", "fullName", "bloodGroup", "hospitalRegistered"]].to_dict(orient="records")})


@app.route("/api/patient/search", methods=["GET"])
def search_patients():
    """Search patients by name, identity marks, allergies, blood group, or chronic conditions."""
    q = request.args.get("q", "").strip().lower()
    field = request.args.get("field", "all")  # name|identityMarks|allergies|bloodGroup|chronicConditions|all
    if not q:
        return jsonify({"patients": []})
    df = load_patients()
    search_cols = {
        "name":              ["fullName"],
        "identityMarks":     ["identityMarks"],
        "allergies":         ["allergies"],
        "bloodGroup":        ["bloodGroup"],
        "chronicConditions": ["chronicConditions"],
        "all":               ["fullName", "identityMarks", "allergies", "bloodGroup", "chronicConditions", "medicalHistory"],
    }.get(field, ["fullName", "identityMarks", "allergies", "bloodGroup", "chronicConditions", "medicalHistory"])
    mask = df[search_cols].apply(lambda col: col.str.lower().str.contains(q, na=False)).any(axis=1)
    results = df[mask].to_dict(orient="records")
    return jsonify({"patients": results, "count": len(results)})


@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():
    """Simple rule-based AI chat grounded in real patient data."""
    body = request.get_json(silent=True) or {}
    message = body.get("message", "").strip().lower()
    df = load_patients()

    # Patient lookup by name or ID
    for _, row in df.iterrows():
        pid  = row["patientId"].lower()
        name = row["fullName"].lower()
        if pid in message or name in message:
            p = row.to_dict()
            reply = (
                f"Patient: {p['fullName']} ({p['patientId']})\n"
                f"Age/Gender: {p['age']} yrs / {p['gender']}\n"
                f"Blood Group: {p['bloodGroup']}\n"
                f"Allergies: {p['allergies'] or 'None'}\n"
                f"Chronic Conditions: {p['chronicConditions'] or 'None'}\n"
                f"Medical History: {p['medicalHistory'] or 'None'}\n"
                f"Identity Marks: {p['identityMarks'] or 'None'}\n"
                f"Hospital: {p['hospitalRegistered']}\n"
                f"Emergency Contact: {p['emergencyContact1Name']} ({p['emergencyContact1Phone']})"
            )
            return jsonify({"reply": reply, "badge": "Patient Record Found"})

    # Blood group query
    for bg in ["a+", "a-", "b+", "b-", "o+", "o-", "ab+", "ab-"]:
        if bg in message:
            matches = df[df["bloodGroup"].str.lower() == bg]
            if not matches.empty:
                names = ", ".join(matches["fullName"].tolist())
                return jsonify({"reply": f"Patients with blood group {bg.upper()}: {names}", "badge": "Blood Group Query"})

    # Stats
    if any(w in message for w in ["how many", "total", "count", "list all"]):
        names = ", ".join(df["fullName"].tolist())
        return jsonify({"reply": f"There are {len(df)} registered patients: {names}", "badge": "System Stats"})

    # Allergy query
    if "allerg" in message:
        at_risk = df[df["allergies"].str.lower().ne("none") & df["allergies"].str.strip().ne("")]
        if not at_risk.empty:
            info = "; ".join([f"{r['fullName']}: {r['allergies']}" for _, r in at_risk.iterrows()])
            return jsonify({"reply": f"Patients with known allergies — {info}", "badge": "Allergy Alert"})

    # Chronic conditions
    if any(w in message for w in ["chronic", "diabetes", "hypertension", "asthma"]):
        at_risk = df[df["chronicConditions"].str.lower().ne("none") & df["chronicConditions"].str.strip().ne("")]
        if not at_risk.empty:
            info = "; ".join([f"{r['fullName']}: {r['chronicConditions']}" for _, r in at_risk.iterrows()])
            return jsonify({"reply": f"Patients with chronic conditions — {info}", "badge": "Chronic Conditions"})

    return jsonify({
        "reply": "I can help you look up patient records, blood groups, allergies, and chronic conditions. Try asking about a specific patient name or ID, or say 'list all patients'.",
        "badge": "Clinical Assistant"
    })


@app.route("/patient/<patient_id>", methods=["GET"])
def get_patient(patient_id):
    p = find_patient(patient_id)
    if p is None:
        return jsonify({"error": "Patient Not Found"}), 404
    records_folder = os.path.join(RECORDS_DIR, patient_id)
    if os.path.exists(records_folder):
        p["medicalRecordFiles"] = os.listdir(records_folder)
    else:
        p["medicalRecordFiles"] = []
    return jsonify(p)


@app.route("/api/patient/<patient_id>/records/summary", methods=["GET"])
def records_summary(patient_id):
    """Return metadata summary of uploaded medical record files for a patient."""
    records_folder = os.path.join(RECORDS_DIR, patient_id)
    if not os.path.exists(records_folder):
        return jsonify({"records": []})
    files = []
    for fname in sorted(os.listdir(records_folder)):
        fpath = os.path.join(records_folder, fname)
        if not os.path.isfile(fpath):
            continue
        stat = os.stat(fpath)
        ext  = os.path.splitext(fname)[1].lower().lstrip(".")
        files.append({
            "name":     fname,
            "type":     ext.upper() if ext else "FILE",
            "sizeKB":   round(stat.st_size / 1024, 1),
            "uploaded": datetime.fromtimestamp(stat.st_mtime).strftime("%d %b %Y"),
        })
    return jsonify({"records": files})


@app.route("/logs", methods=["GET"])
def get_logs():
    if os.path.exists(LOG_PATH):
        with open(LOG_PATH, "r") as f:
            try:
                logs = json.load(f)
            except json.JSONDecodeError:
                logs = []
    else:
        logs = []
    return jsonify({"logs": logs})


# ── Patient Registration ─────────────────────────────────────────── #
@app.route("/api/patient/register", methods=["POST"])
def register_patient():
    body = request.get_json(silent=True) or {}

    full_name  = body.get("fullName", "").strip()
    phone      = body.get("phone", "").strip()
    face_image = body.get("faceImage", "")

    if not full_name:
        return jsonify({"error": "fullName is required"}), 400
    if not phone:
        return jsonify({"error": "phone is required"}), 400
    if not face_image:
        return jsonify({"error": "faceImage is required"}), 400

    patient_id = next_patient_id()

    # Save face image
    save_face_image(patient_id, face_image)

    # Save medical records if provided
    medical_files = body.get("medicalRecords", [])
    saved_records = save_medical_records(patient_id, medical_files) if medical_files else []

    # Format phone with country code
    def fmt_phone(p):
        p = p.strip().replace(" ", "").replace("-", "")
        if p and not p.startswith("+"):
            p = "+91" + p
        return p

    patient_phone   = fmt_phone(phone)
    emergency_phone = fmt_phone(body.get("emergencyContactPhone", phone))

    new_row = {
        "patientId":              patient_id,
        "fullName":               full_name,
        "bloodGroup":             body.get("bloodGroup", "O+"),
        "age":                    body.get("age", "0"),
        "gender":                 body.get("gender", "Male"),
        "dob":                    body.get("dob", ""),
        "patientPhone":           patient_phone,
        "emergencyContact1Name":  body.get("emergencyContactName", "N/A"),
        "emergencyContact1Phone": emergency_phone,
        "hospitalRegistered":     body.get("hospitalRegistered", "General Hospital"),
        "address":                body.get("address", "N/A"),
        "allergies":              body.get("allergies", "None"),
        "identityMarks":          body.get("identityMarks", "None"),
        "medicalHistory":         body.get("medicalHistory", "None"),
        "chronicConditions":      body.get("chronicConditions", "None"),
    }

    df = load_patients()
    df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    df.to_csv(DATA_PATH, index=False)

    return jsonify({
        "status":         "success",
        "patientId":      patient_id,
        "savedRecords":   saved_records,
        "message":        f"Patient {full_name} registered successfully.",
    })


# ── Face Recognition ─────────────────────────────────────────────── #
@app.route("/api/face/recognition", methods=["POST"])
def face_recognition():
    if "file" in request.files:
        file = request.files["file"]
        img_bytes = file.read()
        b64 = "data:image/jpeg;base64," + base64.b64encode(img_bytes).decode()
    else:
        body = request.get_json(silent=True) or {}
        b64 = body.get("faceImage", "")

    if not b64:
        return jsonify({"error": "No image provided"}), 400

    patient = match_face(b64)
    if patient is None:
        return jsonify({"status": "not_found", "message": "No matching patient found"}), 404

    return jsonify({"status": "matched", "patient": patient})


# ── Emergency Alert ──────────────────────────────────────────────── #
@app.route("/send-alert", methods=["POST"])
def send_alert():
    body = request.get_json(silent=True) or {}

    patient_id  = body.get("patientId", "").strip()
    latitude    = body.get("latitude")
    longitude   = body.get("longitude")
    channel_requested = body.get("channel", os.getenv("DEFAULT_NOTIFICATION_CHANNEL", "auto")).lower()
    staff_name        = body.get("staffName", "On-Duty Staff")
    staff_phone       = body.get("staffPhone", "N/A")
    hospital          = body.get("hospital", "")

    if not patient_id:
        return jsonify({"status": "error", "message": "patientId is required"}), 400
    if latitude is None or longitude is None:
        return jsonify({"status": "error", "message": "latitude and longitude are required"}), 400

    try:
        latitude  = float(latitude)
        longitude = float(longitude)
    except (TypeError, ValueError):
        return jsonify({"status": "error", "message": "Invalid coordinates"}), 400

    patient = find_patient(patient_id)
    if patient is None:
        return jsonify({"status": "error", "message": "Patient Not Found."}), 404

    if not hospital:
        hospital = patient.get("hospitalRegistered", "Unknown Hospital")

    contact_name  = patient.get("emergencyContact1Name", "Unknown")
    contact_phone = patient.get("emergencyContact1Phone", "")

    if not contact_phone:
        return jsonify({"status": "error", "message": "No emergency contact phone on file."}), 400

    maps_url      = f"https://maps.google.com/?q={latitude},{longitude}"
    message       = build_message(patient, staff_name, staff_phone, hospital, latitude, longitude)
    digits        = contact_phone.replace("+", "").replace(" ", "").replace("-", "")
    whatsapp_link = f"https://wa.me/{digits}?text={quote(message)}"
    timestamp     = datetime.now(timezone.utc).isoformat()

    channel_used       = "WhatsApp"
    fallback_triggered = False
    fallback_reason    = None

    # Determine sending strategy based on channel_requested
    if channel_requested == "telegram":
        tg_notifier = TelegramNotifier()
        # Contact ID can be specified in request or patient phone / chat id
        tg_target = body.get("telegramChatId") or contact_phone
        tg_result = tg_notifier.send(tg_target, message, latitude=latitude, longitude=longitude)
        notification_sent = tg_result.get("success", False)
        message_id        = tg_result.get("message_id")
        location_msg_id   = tg_result.get("location_message_id")
        location_sent     = location_msg_id is not None or notification_sent
        notify_error      = tg_result.get("error")
        location_error    = notify_error if not notification_sent else None
        channel_used      = "Telegram"

    elif channel_requested == "sms":
        sms_notifier = SMSNotifier()
        sms_result = sms_notifier.send(contact_phone, message, latitude=latitude, longitude=longitude)
        notification_sent = sms_result.get("success", False)
        message_id        = sms_result.get("message_id")
        location_msg_id   = None
        location_sent     = notification_sent  # Maps link is included directly in SMS text
        notify_error      = sms_result.get("error")
        location_error    = notify_error if not notification_sent else None
        channel_used      = "SMS"

    else:

        # Try WhatsApp first (for 'whatsapp' or 'auto')
        wa_notifier = WhatsAppNotifier()
        if wa_notifier.mock_mode:
            message_id        = f"wamid.{uuid.uuid4().hex[:20]}"
            location_msg_id   = f"wamid.{uuid.uuid4().hex[:20]}"
            notification_sent = True
            location_sent     = True
            notify_error      = "Mock Mode - Simulated Delivery"
            location_error    = None
            channel_used      = "WhatsApp"
        else:
            wa_result = wa_notifier.send(digits, message, latitude=latitude, longitude=longitude)
            notification_sent = wa_result.get("success", False)
            message_id        = wa_result.get("message_id")
            location_msg_id   = wa_result.get("location_message_id")
            notify_error      = wa_result.get("error")
            location_error    = wa_result.get("error") if not location_msg_id else None
            location_sent     = location_msg_id is not None
            channel_used      = "WhatsApp"

            # Auto Fallback to SMS if WhatsApp failed (e.g. token expired) and mode is 'auto'
            if not notification_sent and channel_requested == "auto":
                fallback_reason = f"WhatsApp failed ({notify_error}). Token may be expired or invalid. Falling back to SMS."
                print(f"[Alert] {fallback_reason}")

                sms_notifier = SMSNotifier()
                sms_result = sms_notifier.send(contact_phone, message, latitude=latitude, longitude=longitude)
                
                if sms_result.get("success"):
                    notification_sent  = True
                    location_sent      = True
                    message_id         = sms_result.get("message_id")
                    channel_used       = "SMS"
                    fallback_triggered = True
                    notify_error       = None
                    location_error     = None
                else:
                    notify_error = f"WhatsApp failed ({notify_error}) AND SMS fallback failed ({sms_result.get('error')})"

    log_status = "Sent" if notification_sent else "Failed"

    append_log({
        "patientId":         patient_id,
        "patientName":       patient["fullName"],
        "contactName":       contact_name,
        "contactNumber":     contact_phone,
        "channel":           channel_used,
        "fallbackTriggered": fallback_triggered,
        "fallbackReason":    fallback_reason,
        "status":            log_status,
        "messageId":         message_id,
        "locationMessageId": location_msg_id,
        "locationSent":      location_sent,
        "locationError":     location_error,
        "error":             notify_error,
        "locationLink":      maps_url,
        "whatsappLink":      whatsapp_link,
        "latitude":          latitude,
        "longitude":         longitude,
        "timestamp":         timestamp,
    })

    return jsonify({
        "status":            "success" if notification_sent else "error",
        "patientId":         patient_id,
        "patientName":       patient["fullName"],
        "bloodGroup":        patient["bloodGroup"],
        "contactName":       contact_name,
        "contactNumber":     contact_phone,
        "channel":           channel_used,
        "fallbackTriggered": fallback_triggered,
        "fallbackReason":    fallback_reason,
        "locationLink":      maps_url,
        "whatsappLink":      whatsapp_link,
        "notificationSent":  notification_sent,
        "locationSent":      location_sent,
        "messageId":         message_id,
        "locationMessageId": location_msg_id,
        "notifyError":       notify_error,
        "locationError":     location_error,
        "timestamp":         timestamp,
    })



@app.route("/webhook", methods=["POST"])
def whatsapp_webhook():
    """Receive status callbacks / delivery receipts from WhatsApp.
    Location is now sent immediately with the alert, so no confirmation handling is needed here.
    """
    data = request.get_json(silent=True) or {}
    # Log the incoming webhook for debugging
    print(f"[Webhook] Received: {json.dumps(data, indent=2)}")
    return jsonify({"ok": True})


if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", 5000))
    print(f"\n[*] AgentVerse Emergency Agent running on http://localhost:{port}\n")
    app.run(host="0.0.0.0", port=port, debug=True)
