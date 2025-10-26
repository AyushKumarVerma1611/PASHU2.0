from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from db.mongo import get_db

settings_bp = Blueprint("settings", __name__)


@settings_bp.route("/", methods=["GET"])
@jwt_required()
def get_settings():
    db = get_db()
    user_id = get_jwt_identity()
    user = db.users.find_one({"_id": db.to_object_id(user_id)}, {"password": 0})
    if not user:
        return jsonify({"error": "User not found"}), 404
    user["id"] = str(user.pop("_id"))
    return jsonify(user)


@settings_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    data = request.get_json(force=True)
    full_name = data.get("fullName")
    email = data.get("email")

    db = get_db()
    user_id = get_jwt_identity()

    update = {}
    if full_name is not None:
        update["username"] = full_name
    if email is not None:
        update["email"] = email

    if update:
        db.users.update_one({"_id": db.to_object_id(user_id)}, {"$set": update})

    return jsonify({"success": True})


@settings_bp.route("/preferences", methods=["PUT"])
@jwt_required()
def update_preferences():
    data = request.get_json(force=True)
    notifications = data.get("notifications")
    units = data.get("units")

    db = get_db()
    user_id = get_jwt_identity()

    update_set = {}
    if isinstance(notifications, dict):
        update_set["settings.notifications"] = notifications
    if isinstance(units, dict):
        update_set["settings.units"] = units

    if update_set:
        db.users.update_one({"_id": db.to_object_id(user_id)}, {"$set": update_set})

    return jsonify({"success": True})


@settings_bp.route("/delete", methods=["DELETE"])
@jwt_required()
def delete_account():
    db = get_db()
    user_id = get_jwt_identity()
    oid = db.to_object_id(user_id)
    db.history.delete_many({"user_id": oid})
    db.users.delete_one({"_id": oid})
    return jsonify({"success": True})
