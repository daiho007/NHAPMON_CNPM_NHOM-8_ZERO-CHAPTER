
import os
from supabase import create_client, Client


# Biến lưu kết nối Supabase
supabase: Client | None = None


def init_supabase():
    """
    Khởi tạo kết nối đến Supabase.
    """
    global supabase

    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

    if not supabase_url or not supabase_key:
        raise RuntimeError(
            "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY "
            "in environment variables."
        )

    supabase = create_client(
        supabase_url,
        supabase_key
    )

    return supabase


def get_supabase():
    """
    Lấy kết nối Supabase hiện tại.
    """
    global supabase

    if supabase is None:
        return init_supabase()

    return supabase
