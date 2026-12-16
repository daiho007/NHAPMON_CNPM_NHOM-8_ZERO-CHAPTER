
import sqlite3
from flask import current_app, g


def get_db():
    """Lấy kết nối database hiện tại."""
    if "db" not in g:
        db_path = current_app.config["DATABASE"]

        g.db = sqlite3.connect(db_path)
        g.db.row_factory = sqlite3.Row

        # Bật kiểm tra khóa ngoại
        g.db.execute("PRAGMA foreign_keys = ON")

    return g.db


def close_db(e=None):
    """Đóng kết nối database."""
    db = g.pop("db", None)

    if db is not None:
        db.close()


def init_db():
    """Khởi tạo các bảng từ file schema.sql."""
    db = get_db()

    schema_path = (
        current_app.root_path
        + "/database/schema.sql"
    )

    with open(schema_path, "r", encoding="utf-8") as file:
        db.executescript(file.read())

    db.commit()


def init_app(app):
    """Đăng ký chức năng đóng kết nối với Flask."""
    app.teardown_appcontext(close_db)
