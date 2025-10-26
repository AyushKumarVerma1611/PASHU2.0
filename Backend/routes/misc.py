from flask import Blueprint, jsonify

misc_bp = Blueprint("misc", __name__)


@misc_bp.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@misc_bp.route("/breeds", methods=["GET"])
def breeds():
    # Static list placeholder; could be fetched from DB in future
    items = [
        "Gir",
        "Sahiwal",
        "Murrah Buffalo",
        "Red Sindhi",
    ]
    return jsonify({"items": items})
