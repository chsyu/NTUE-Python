import { Hono } from "hono";
import { cors } from "hono/cors";
import { posts } from "./posts.js";

const app = new Hono();

// 允許跨來源請求，讓部署後的前端頁面能直接呼叫 Vercel API
app.use("/*", cors());

// 健康檢查端點，方便部署後直接開啟根網址確認服務狀態
app.get("/", (c) =>
  c.json({
    status: "ok",
    service: "hono-blog-api",
  })
);

app.get("/api/posts", (c) => c.json(posts));

app.get("/api/posts/:slug", (c) => {
  const slug = c.req.param("slug");
  const post = posts.find((item) => item.slug === slug);
  return c.json(post ?? { error: "Post not found" });
});

// Vercel 原生支援 Hono：直接匯出 app，由平台自動接管 Serverless 執行
export default app;
