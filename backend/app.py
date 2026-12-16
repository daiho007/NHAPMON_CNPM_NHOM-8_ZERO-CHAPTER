
from flask import Flask
from routes.health import health_bp

app = Flask(__name__)

# Đăng ký các nhóm API
app.register_blueprint(health_bp)


@app.route("/")
def home():
    return {
        "project": "ZeroChapter",
        "message": "Welcome to ZeroChapter Backend!"
    }


if __name__ == "__main__":
    app.run(debug=True)
