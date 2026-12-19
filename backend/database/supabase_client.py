import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Đọc file .env ở thư mục backend
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Kiểm tra cấu hình
if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Thiếu SUPABASE_URL hoặc SUPABASE_KEY trong file .env")

# Khởi tạo kết nối Supabase
supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)
