
import os
from flask import Flask

from database.db import init_app, init_db
from routes.health import health_bp


app = Flask(__name__)

# Cấu hình đường dẫn database
os.makedirs(app.instance_path, exist_ok=True)

app.config["DATABASE"] = os.path.join(
    app.instance_path,
    "zerochapter.db"
)

# Đăng ký quản lý database
init_app(app)

# Đăng ký API
app.register_blueprint(health_bp)


@app.route("/")
def home():
    return {
        "project": "ZeroChapter",
        "message": "Welcome to ZeroChapter Backend!"
    }


@app.cli.command("init-db")
def initialize_database():
    init_db()
    print("Database initialized successfully!")


if __name__ == "__main__":
    app.run(debug=True)
