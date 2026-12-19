
import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from routes.health import health_bp


# Đọc cấu hình từ file .env
load_dotenv()

app = Flask(__name__)

# Cấu hình CORS để frontend có thể gọi API
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": os.getenv(
                "FRONTEND_URL",
                "http://localhost:5500"
            )
        }
    }
)

# Đăng ký API kiểm tra trạng thái backend
app.register_blueprint(health_bp)


@app.route("/")
def home():
    return {
        "project": "ZeroChapter",
        "message": "Welcome to ZeroChapter Backend!"
    }


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=os.getenv("FLASK_DEBUG", "true").lower() == "true"
    )
