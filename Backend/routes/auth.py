from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
from db.mongo import db

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    payload = request.get_json(force=True)
    username = payload.get("username", "").strip()
    email = payload.get("email", "").strip().lower()
    password = payload.get("password", "")

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if db.users.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 409

    hashed = generate_password_hash(password)
    user = {
        "username": username,
        "email": email,
        "password": hashed,
        "settings": {
            "notifications": {"featureAnnouncements": True, "weeklySummary": False},
            "units": {"weight": "kg", "height": "cm"},
        },
        "created_at": db.now(),
    }

    result = db.users.insert_one(user)
    user_id = str(result.inserted_id)

    access_token = create_access_token(identity=user_id, expires_delta=timedelta(days=7))
    return jsonify({"token": access_token, "user": {"id": user_id, "username": username, "email": email}}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    payload = request.get_json(force=True)
    email = payload.get("email", "").strip().lower()
    password = payload.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = db.users.find_one({"email": email})
    if not user or not check_password_hash(user.get("password", ""), password):
        return jsonify({"error": "Invalid credentials"}), 401

    access_token = create_access_token(identity=str(user["_id"]), expires_delta=timedelta(days=7))
    return jsonify({"token": access_token, "user": {"id": str(user["_id"]), "username": user.get("username"), "email": user.get("email")}})


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = db.users.find_one({"_id": db.to_object_id(user_id)}, {"password": 0})
    if not user:
        return jsonify({"error": "User not found"}), 404
    user["id"] = str(user.pop("_id"))
    if user.get("created_at"):
        user["created_at"] = user["created_at"].isoformat()
    return jsonify(user)
