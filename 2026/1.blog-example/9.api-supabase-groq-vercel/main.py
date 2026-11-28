import os
import httpx
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# 本機開發會讀取 .env；部署到 Vercel 時會自動讀取後台設定的 Environment Variables
load_dotenv()

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_supabase_config() -> tuple[str, dict[str, str]]:
    """延遲讀取環境變數，避免缺少設定時整個 Serverless Function 啟動崩潰。"""
    url = (os.getenv("SUPABASE_URL") or "").strip().rstrip("/")
    key = (os.getenv("SUPABASE_SERVICE_ROLE") or "").strip()
    if not url or not key:
        raise HTTPException(
            status_code=500,
            detail="尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE（請在 Vercel Environment Variables 設定後重新部署）",
        )
    # 透過 Supabase PostgREST API 存取，避免 supabase-py 套件過大在 Vercel Serverless 失敗
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
    }
    return f"{url}/rest/v1/posts", headers


@app.get("/")
def health():
    return {
        "status": "ok",
        "service": "blog-api-supabase-groq",
        "env_ready": {
            "SUPABASE_URL": bool(os.getenv("SUPABASE_URL")),
            "SUPABASE_SERVICE_ROLE": bool(os.getenv("SUPABASE_SERVICE_ROLE")),
            "GROQ_API_KEY": bool(os.getenv("GROQ_API_KEY")),
        },
    }


@app.get("/api/posts")
def root():
    endpoint, headers = _get_supabase_config()
    try:
        response = httpx.get(
            endpoint,
            params={"select": "id,slug,title,author,content", "order": "id.asc"},
            headers=headers,
            timeout=15.0,
        )
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=exc.response.status_code,
            detail=f"Supabase 查詢失敗：{exc.response.text}",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc


@app.get("/api/posts/{slug}")
def get_post(slug: str):
    endpoint, headers = _get_supabase_config()
    try:
        response = httpx.get(
            endpoint,
            params={
                "select": "id,slug,title,author,content",
                "slug": f"eq.{slug}",
                "limit": "1",
            },
            headers=headers,
            timeout=15.0,
        )
        response.raise_for_status()
        rows = response.json()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=exc.response.status_code,
            detail=f"Supabase 查詢失敗：{exc.response.text}",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc

    if rows:
        return rows[0]
    return {"error": "Post not found"}


@app.post("/api/posts/{slug}/summary")
def summarize_post(slug: str):
    groq_api_key = (os.getenv("GROQ_API_KEY") or "").strip()
    groq_model = (os.getenv("GROQ_MODEL") or "openai/gpt-oss-20b").strip()

    if not groq_api_key or groq_api_key == "YOUR_GROQ_API_KEY_HERE":
        raise HTTPException(
            status_code=500,
            detail="後端尚未設定 GROQ_API_KEY（請在 Vercel Environment Variables 設定後重新部署）",
        )

    # 1) 先從 Supabase 取出該篇文章
    endpoint, headers = _get_supabase_config()
    try:
        res = httpx.get(
            endpoint,
            params={"select": "title,content", "slug": f"eq.{slug}", "limit": "1"},
            headers=headers,
            timeout=15.0,
        )
        res.raise_for_status()
        rows = res.json()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase 查詢失敗：{exc}") from exc

    if not rows:
        raise HTTPException(status_code=404, detail="找不到文章")

    post = rows[0]

    # 2) 由後端呼叫 Groq API，配合 Vercel Serverless 逾時限制設為 25 秒
    try:
        response = httpx.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {groq_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": groq_model,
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
            timeout=25.0,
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
