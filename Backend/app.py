from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

from routes.auth import auth_bp
from routes.ai import ai_bp
from routes.history import history_bp
from routes.settings import settings_bp
from routes.misc import misc_bp


def create_app():
    load_dotenv()
    app = Flask(__name__)

    app.config["JWT_SECRET_KEY"] = os.getenv("FLASK_SECRET", "dev_secret")
    app.config["CLIENT_ORIGIN"] = os.getenv("CLIENT_ORIGIN", "http://localhost:5173")

    # CORS for API routes
    CORS(
        app,
        resources={r"/api/*": {"origins": [app.config["CLIENT_ORIGIN"], "http://localhost:5173", "http://127.0.0.1:5173"]}},
        supports_credentials=True,
    )

    # Initialize JWT
    JWTManager(app)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(ai_bp, url_prefix="/api")
    app.register_blueprint(history_bp, url_prefix="/api/history")
    app.register_blueprint(settings_bp, url_prefix="/api/settings")
    app.register_blueprint(misc_bp, url_prefix="/api")

    # JSON error handlers for API
    def _as_api_error(status, message):
        if request.path.startswith("/api"):
            return jsonify({"error": message}), status
        return message, status

    @app.errorhandler(400)
    def handle_400(e):
        return _as_api_error(400, getattr(e, "description", "Bad Request"))

    @app.errorhandler(401)
    def handle_401(e):
        return _as_api_error(401, getattr(e, "description", "Unauthorized"))

    @app.errorhandler(404)
    def handle_404(e):
        return _as_api_error(404, "Not found")

    @app.errorhandler(405)
    def handle_405(e):
        return _as_api_error(405, "Method Not Allowed")

    @app.errorhandler(500)
    def handle_500(e):
        return _as_api_error(500, "Internal Server Error")

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.getenv("PORT", 5000))
    app.run(
        host="0.0.0.0", port=port, debug=os.getenv("FLASK_ENV") == "development"
    )
