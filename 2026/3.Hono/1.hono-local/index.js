import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { posts } from "./posts.js";

const app = new Hono();

// 允許跨來源請求，讓本地前端頁面能直接呼叫本 API
app.use("/*", cors());

app.get("/api/posts", (c) => c.json(posts));

app.get("/api/posts/:slug", (c) => {
  const slug = c.req.param("slug");
  const post = posts.find((item) => item.slug === slug);
  return c.json(post ?? { error: "Post not found" });
});

const port = Number(process.env.PORT) || 5000;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Hono server is running on http://localhost:${info.port}`);
});
