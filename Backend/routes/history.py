from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from db.mongo import db

history_bp = Blueprint("history", __name__)


@history_bp.route("/", methods=["GET"])
@history_bp.route("", methods=["GET"])  # support without trailing slash
@jwt_required()
def list_history():
    user_id = get_jwt_identity()
    cursor = db.history.find({"user_id": db.to_object_id(user_id)}).sort("created_at", -1)
    items = []
    for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        doc["user_id"] = str(doc["user_id"])  # stringify
        if doc.get("created_at"):
            doc["created_at"] = doc["created_at"].isoformat()
        items.append(doc)
    return jsonify({"items": items})


@history_bp.route("/<history_id>", methods=["DELETE"])
@jwt_required()
def delete_history(history_id):
    user_id = get_jwt_identity()
    result = db.history.delete_one({"_id": db.to_object_id(history_id), "user_id": db.to_object_id(user_id)})
    if result.deleted_count == 0:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"success": True})
