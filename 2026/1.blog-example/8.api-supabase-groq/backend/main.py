import os
import httpx
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE = os.getenv("SUPABASE_SERVICE_ROLE")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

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


@app.post("/api/posts/{slug}/summary")
def summarize_post(slug: str):
    if not GROQ_API_KEY or GROQ_API_KEY == "YOUR_GROQ_API_KEY_HERE":
        raise HTTPException(
            status_code=500,
            detail="後端尚未設定 GROQ_API_KEY，請在 backend/.env 填入金鑰後重啟伺服器",
        )

    # 1) 先從 Supabase 取出該篇文章
    try:
        res = (
            supabase.table("posts")
            .select("title,content")
            .eq("slug", slug)
            .limit(1)
            .execute()
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc

    if not res.data:
        raise HTTPException(status_code=404, detail="找不到文章")

    post = res.data[0]

    # 2) 由後端呼叫 Groq API，金鑰不會暴露到瀏覽器
    try:
        response = httpx.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": GROQ_MODEL,
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "你是一位文章摘要助手。請用繁體中文（台灣用語）將文章整理成 "
                            "3 點精簡重點，每點一行，不需額外開場白。"
                        ),
                    },
                    {
                        "role": "user",
                        "content": f"標題：{post['title']}\n內容：{post['content']}",
                    },
                ],
            },
            timeout=60.0,
        )
        response.raise_for_status()
        data = response.json()
        summary = data["choices"][0]["message"]["content"].strip()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=exc.response.status_code,
            detail=f"Groq API 錯誤：{exc.response.text}",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Groq 呼叫失敗：{exc}") from exc

    return {"slug": slug, "summary": summary}


if __name__ == "__main__":
    uvicorn.run("main:app", port=5000, reload=True)
