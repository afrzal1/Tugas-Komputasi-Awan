"""
FacilityBook — Back-End REST API Server (Python Flask)
Komunikasi Front-End <-> Back-End menggunakan protokol HTTP (JSON + CORS).
Persistensi data menggunakan Python DICT/JSON in-memory (tanpa database).
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from data import BOOKINGS, COUNTERS, FACILITIES, USERS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

CATEGORY_IMAGE_MAP = {
    "Lab": "assets/images/computer-lab.svg",
    "Classroom": "assets/images/classroom.svg",
    "Auditorium": "assets/images/auditorium.svg",
    "Sports": "assets/images/basketball.svg",
}


def sanitize_user(user: dict) -> dict:
    """Return user dictionary without exposing the password field."""
    return {k: v for k, v in user.items() if k != "password"}


# ---------------------------------------------------------------------------
# HEALTH CHECK
# ---------------------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify(
        {
            "status": "ok",
            "service": "FacilityBook Back-End API",
            "storage": "in-memory JSON/DICT",
        }
    ), 200


# ---------------------------------------------------------------------------
# AUTHENTICATION (Register & Login)
# ---------------------------------------------------------------------------
@app.route("/api/auth/register", methods=["POST"])
def register():
    payload = request.get_json(silent=True) or {}

    full_name = str(payload.get("full_name", "")).strip()
    nim_nip = str(payload.get("nim_nip", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    role = str(payload.get("role", "Mahasiswa")).strip()

    if not all([full_name, nim_nip, email, password]):
        return jsonify({"error": "All required fields must be filled."}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    if role not in {"Mahasiswa", "Dosen", "Admin"}:
        return jsonify({"error": "Invalid role. Choose Mahasiswa, Dosen, or Admin."}), 400

    for existing in USERS.values():
        if existing["email"].lower() == email:
            return jsonify({"error": "Campus email is already registered."}), 409
        if existing["nim_nip"] == nim_nip:
            return jsonify({"error": "NIM / NIP is already registered."}), 409

    COUNTERS["user"] += 1
    user_id = f"USR-{COUNTERS['user']:03d}"

    new_user = {
        "id": user_id,
        "full_name": full_name,
        "nim_nip": nim_nip,
        "email": email,
        "password": password,
        "role": role,
    }
    USERS[user_id] = new_user

    return jsonify(
        {
            "message": "Account created successfully.",
            "user": sanitize_user(new_user),
        }
    ), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}

    identifier = str(payload.get("identifier", "")).strip().lower()
    password = str(payload.get("password", ""))

    if not identifier or not password:
        return jsonify({"error": "Email / NIM / NIP and password are required."}), 400

    matched_user = None
    for user in USERS.values():
        if (
            user["email"].lower() == identifier
            or user["nim_nip"].lower() == identifier
        ):
            matched_user = user
            break

    if not matched_user or matched_user["password"] != password:
        return jsonify({"error": "Invalid credentials. Please check your Email/NIM/NIP and password."}), 401

    return jsonify(
        {
            "message": "Login successful.",
            "user": sanitize_user(matched_user),
        }
    ), 200


# ---------------------------------------------------------------------------
# USERS CRUD (/api/users)
# ---------------------------------------------------------------------------
@app.route("/api/users", methods=["GET"])
def get_users():
    return jsonify({"users": [sanitize_user(u) for u in USERS.values()]}), 200


@app.route("/api/users/<user_id>", methods=["GET"])
def get_user(user_id):
    user = USERS.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": sanitize_user(user)}), 200


@app.route("/api/users/<user_id>", methods=["PUT"])
def update_user(user_id):
    user = USERS.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404

    payload = request.get_json(silent=True) or {}
    if "full_name" in payload and str(payload["full_name"]).strip():
        user["full_name"] = str(payload["full_name"]).strip()
    if "email" in payload and str(payload["email"]).strip():
        user["email"] = str(payload["email"]).strip().lower()
    if "role" in payload and payload["role"] in {"Mahasiswa", "Dosen", "Admin"}:
        user["role"] = payload["role"]
    if "password" in payload and len(str(payload["password"])) >= 6:
        user["password"] = str(payload["password"])

    return jsonify(
        {
            "message": "User updated successfully.",
            "user": sanitize_user(user),
        }
    ), 200


@app.route("/api/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    if user_id not in USERS:
        return jsonify({"error": "User not found."}), 404

    removed = USERS.pop(user_id)
    return jsonify(
        {
            "message": f"User {removed['full_name']} deleted.",
            "id": user_id,
        }
    ), 200


# ---------------------------------------------------------------------------
# FACILITIES CRUD (/api/facilities)
# ---------------------------------------------------------------------------
@app.route("/api/facilities", methods=["GET"])
def get_facilities():
    search = request.args.get("search", "").strip().lower()
    category = request.args.get("category", "All").strip()
    status = request.args.get("status", "All").strip()

    results = []
    for fac in FACILITIES.values():
        if search and (
            search not in fac["name"].lower()
            and search not in fac["location"].lower()
            and search not in fac["category"].lower()
        ):
            continue
        if category and category != "All" and fac["category"].lower() != category.lower():
            continue
        if status and status != "All" and fac["status"].lower() != status.lower():
            continue
        results.append(fac)

    return jsonify({"facilities": results, "total": len(results)}), 200


@app.route("/api/facilities/<facility_id>", methods=["GET"])
def get_facility(facility_id):
    fac = FACILITIES.get(facility_id)
    if not fac:
        return jsonify({"error": "Facility not found."}), 404
    return jsonify({"facility": fac}), 200


@app.route("/api/facilities", methods=["POST"])
def create_facility():
    payload = request.get_json(silent=True) or {}

    name = str(payload.get("name", "")).strip()
    category = str(payload.get("category", "Lab")).strip()
    location = str(payload.get("location", "")).strip()
    status = str(payload.get("status", "Available")).strip()
    description = str(
        payload.get(
            "description",
            "Campus facility available for academic and student activities.",
        )
    ).strip()

    try:
        capacity = int(payload.get("capacity", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Capacity must be a valid positive number."}), 400

    if not name or not location or capacity <= 0:
        return jsonify(
            {"error": "Facility name, location, and positive capacity are required."}
        ), 400

    if status not in {"Available", "Booked", "Maintenance"}:
        return jsonify(
            {"error": "Invalid status. Choose Available, Booked, or Maintenance."}
        ), 400

    COUNTERS["facility"] += 1
    fac_id = f"FAC-{COUNTERS['facility']:03d}"

    image = payload.get("image") or CATEGORY_IMAGE_MAP.get(
        category, "assets/images/classroom.svg"
    )

    new_facility = {
        "id": fac_id,
        "name": name,
        "category": category,
        "location": location,
        "capacity": capacity,
        "status": status,
        "description": description,
        "image": image,
    }
    FACILITIES[fac_id] = new_facility

    return jsonify(
        {
            "message": "Facility created successfully.",
            "facility": new_facility,
        }
    ), 201


@app.route("/api/facilities/<facility_id>", methods=["PUT"])
def update_facility(facility_id):
    fac = FACILITIES.get(facility_id)
    if not fac:
        return jsonify({"error": "Facility not found."}), 404

    payload = request.get_json(silent=True) or {}

    if "name" in payload and str(payload["name"]).strip():
        fac["name"] = str(payload["name"]).strip()
    if "category" in payload and str(payload["category"]).strip():
        fac["category"] = str(payload["category"]).strip()
        if not payload.get("image"):
            fac["image"] = CATEGORY_IMAGE_MAP.get(fac["category"], fac["image"])
    if "location" in payload and str(payload["location"]).strip():
        fac["location"] = str(payload["location"]).strip()
    if "capacity" in payload:
        try:
            cap = int(payload["capacity"])
            if cap <= 0:
                return jsonify({"error": "Capacity must be greater than 0."}), 400
            fac["capacity"] = cap
        except (TypeError, ValueError):
            return jsonify({"error": "Capacity must be a valid integer."}), 400
    if "status" in payload:
        if payload["status"] not in {"Available", "Booked", "Maintenance"}:
            return jsonify({"error": "Invalid status value."}), 400
        fac["status"] = payload["status"]
    if "description" in payload and str(payload["description"]).strip():
        fac["description"] = str(payload["description"]).strip()

    return jsonify(
        {
            "message": "Facility updated successfully.",
            "facility": fac,
        }
    ), 200


@app.route("/api/facilities/<facility_id>", methods=["DELETE"])
def delete_facility(facility_id):
    if facility_id not in FACILITIES:
        return jsonify({"error": "Facility not found."}), 404

    removed = FACILITIES.pop(facility_id)
    return jsonify(
        {
            "message": f"Facility '{removed['name']}' deleted successfully.",
            "id": facility_id,
        }
    ), 200


# ---------------------------------------------------------------------------
# DASHBOARD STATS (Aggregates Facilities & Bookings dicts)
# ---------------------------------------------------------------------------
@app.route("/api/dashboard/stats", methods=["GET"])
def get_dashboard_stats():
    user_id = request.args.get("user_id", "").strip()

    available_facilities = sum(
        1 for fac in FACILITIES.values() if fac["status"] == "Available"
    )
    active_bookings = [
        bk for bk in BOOKINGS.values() if bk["status"] == "Active"
    ]
    my_active_bookings = (
        sum(1 for bk in active_bookings if bk["user_id"] == user_id)
        if user_id
        else len(active_bookings)
    )

    return jsonify(
        {
            "total_available_facilities": available_facilities,
            "total_facilities": len(FACILITIES),
            "my_active_bookings": my_active_bookings,
            "upcoming_schedule": len(active_bookings),
        }
    ), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
