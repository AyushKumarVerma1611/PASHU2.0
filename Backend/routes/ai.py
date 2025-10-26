from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.ai_provider import predict_breed_from_image, chat_reply
from db.mongo import db

ai_bp = Blueprint("ai", __name__)


@ai_bp.route("/predict", methods=["POST"])
@jwt_required(optional=True)
def predict():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    image_file = request.files["file"]
    try:
        prediction = predict_breed_from_image(image_file)

        # Save to history if user is authenticated
        user_id = get_jwt_identity()
        if user_id:
            doc = {
                "user_id": db.to_object_id(user_id),
                "breed": prediction.get("breed"),
                "confidence": prediction.get("confidence"),
                "scientific_name": prediction.get("scientific_name"),
                "other_names": prediction.get("other_names", []),
                "milk_yield": prediction.get("milk_yield"),
                "regions": prediction.get("regions", []),
                "key_features": prediction.get("key_features", []),
                "description": prediction.get("description"),
                "created_at": db.now(),
            }
            db.history.insert_one(doc)

        return jsonify({"prediction": prediction})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ai_bp.route("/chat", methods=["POST"])
@jwt_required(optional=True)
def chat():
    data = request.get_json(force=True)
    message = data.get("message", "").strip()
    if not message:
        return jsonify({"error": "Message is required"}), 400

    try:
        response = chat_reply(message)
        return jsonify({"response": response})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
