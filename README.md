# NTUE-Python

本課程聚焦於 Python 程式設計與現代全端開發流程，從基礎語法、RESTful API 設計、資料庫串接，到 AI (LLM) 整合與雲端部署，協助學生透過漸進式實作掌握完整的 Web 應用開發生命週期。

## 課程內容總覽

### 2026（最新年度）
- `2026/1.blog-example`：以部落格系統為主軸，循序漸進演進至雲端部署的全端實作：
  1. `1.frontend-backend-codes`：前後端分離基礎架構（FastAPI + 原生前端）。
  2. `2.hello-pydantic`：Pydantic 資料模型定義與基礎應用。
  3. `3.typeValidate`：FastAPI 型別驗證與請求／回應資料檢查。
  4. `4.refactor`：後端專案分層重構（`routers`、`schemas`、`db`）。
  5. `5.frontend-supabase`：前端直接串接 Supabase 雲端資料庫。
  6. `6.api-supabase`：透過 FastAPI 後端整合 Supabase 提供 RESTful API。
  7. `7.frontend-supabase-groq`：前端整合 Supabase 與 Groq AI 服務。
  8. `8.api-supabase-groq`：FastAPI 後端整合 Supabase 與 Groq AI。
  9. `9.api-supabase-groq-vercel`：將 FastAPI + Supabase + Groq 專案部署至 Vercel。
- `2026/2.api`：第三方 API 串接實作練習：
  1. `1.cwbWeather`：氣象開放資料 API 查詢應用。
  2. `2.groqChatBot`：串接 Groq API 實作 AI 聊天機器人。

### 2025
- `2025/1.blog-example`：部落格前後端協作與資料渲染流程。
- `2025/2.sql-database`：SQL 資料庫設計、關聯操作與 Vercel 部署。
- `2025/3.web-server`：Web 伺服器架設與實作。
- `2025/4.llm-rag`：大型語言模型（LLM）與 RAG 應用實作。
- `2025/5.auth`：身分驗證整合（FastAPI + Firebase Auth）。

### 2021 – 2024（過往年度）
- 涵蓋 Python 基礎語法、資料分析、網頁爬蟲、自動化、測試、React 前端練習、Tailwind CSS 版型與 Docker 容器化部署等主題。

## 範例程式碼
以下程式節錄自 `2026/1.blog-example/1.frontend-backend-codes/backend/posts.py` 的應用示範，展示如何整理後端文章列表並輸出標題：

```python
from typing import List, Dict

from posts import posts  # 與 posts.py 放在同一資料夾即可匯入


def list_post_titles(items: List[Dict[str, str]]) -> List[str]:
    return [item["title"] for item in items]


if __name__ == "__main__":
    for title in list_post_titles(posts):
        print(title)
```

## Course Materials
[上課教材](https://drive.google.com/drive/folders/1RROhGXXTxC4N_7W6XYZw99kd649Ui9DV?fbclid=IwAR1jT4BrnzBFrgshGb5txAzNjRCcGsETAIy_3Lc2ZQhu4k-bz4tN9P12YqA)
