import os
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE = os.getenv("SUPABASE_SERVICE_ROLE")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE:
    raise RuntimeError(
        "請先複製 .env.example 為 .env，並填入 SUPABASE_URL 與 SUPABASE_SERVICE_ROLE"
    )

# 後端使用 service_role key，不暴露在瀏覽器端
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/posts")
def root():
    try:
        res = (
            supabase.table("posts")
            .select("id,slug,title,author,content")
            .order("id")
            .execute()
        )
        return res.data
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc


@app.get("/api/posts/{slug}")
def get_post(slug: str):
    try:
        res = (
            supabase.table("posts")
            .select("id,slug,title,author,content")
            .eq("slug", slug)
            .limit(1)
            .execute()
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc

    if res.data:
        return res.data[0]
    return {"error": "Post not found"}


if __name__ == "__main__":
    uvicorn.run("main:app", port=5000, reload=True)
