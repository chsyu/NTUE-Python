-- 救急用：在 Supabase SQL Editor 貼上執行，即可建立 posts 資料表、寫入 10 篇範例文章並開啟唯讀 RLS

-- 1) 建立 posts 資料表
create table if not exists public.posts (
  id integer primary key,
  slug text not null unique,
  title text not null,
  author text not null,
  content text not null
);

-- 2) 寫入 10 篇範例文章（可重複執行，不會因主鍵衝突報錯）
insert into public.posts (id, slug, title, author, content)
values
  (1, 'introduction-to-python', 'Python 入門指南', 'Alice', 'Python 是目前最受歡迎的程式語言之一，以簡潔易讀的語法聞名，非常適合初學者作為第一門程式語言。開始學習 Python 時，建議先掌握變數宣告與基本資料型態，包括整數、浮點數、字串與布林值，接著熟悉串列（list）、字典（dict）與集合（set）等常用資料結構。

在流程控制方面，Python 使用縮排取代大括號來區分程式區塊，強迫開發者寫出整齊的程式碼。透過 if 條件判斷、for 與 while 迴圈，再搭配函式（def）將重複邏輯封裝起來，就能寫出結構清晰的小工具。最後，善用內建的標準函式庫與 pip 套件管理工具，你可以快速跨足資料分析、網頁爬蟲、後端開發與人工智慧等不同領域。'),
  (2, 'advanced-python-tips', '進階 Python 技巧', 'Bob', '當你熟悉 Python 基礎語法後，學習進階特性可以大幅提升程式碼的可讀性與執行效率。首先是串列推導式（List Comprehension）與生成器（Generator），前者能用一行簡潔語法建立新串列，後者則透過 yield 延遲計算，在處理大量資料時有效節省記憶體。

其次，裝飾器（Decorator）能讓你不修改原函式內容，就替函式加上紀錄日誌、權限檢查或效能計時等共用邏輯。搭配型別提示（Type Hints）與 dataclass，團隊合作時能更早透過靜態檢查工具發現型別錯誤。最後，在處理 I/O 密集任務時，善用 async/await 非同步協程，能讓程式在等待網路或資料庫回應期間持續處理其他工作，顯著改善吞吐量。'),
  (3, 'javascript-basics', 'JavaScript 基礎', 'Carol', 'JavaScript 是瀏覽器端不可或缺的程式語言，負責讓靜態網頁具備互動能力。現代 JavaScript 開發強調使用 const 與 let 取代過時的 var，避免變數作用域混亂；同時善用箭頭函式、解構賦值與模板字串，能讓程式碼更精簡好懂。

在網頁操作方面，透過 document.querySelector 取得畫面元素，並使用 addEventListener 監聽點擊或輸入事件，即可動態更新介面內容。為了避免 XSS 安全風險，呈現純文字資料時應優先使用 textContent 而非 innerHTML。此外，由於向後端伺服器請求資料需要時間，理解 Promise 與 async/await 非同步語法，搭配 try/catch 處理網路錯誤，是寫出穩定前端應用的關鍵基礎。'),
  (4, 'web-api-design', 'Web API 設計原則', 'David', '良好的 Web API 設計能讓前端、行動裝置與第三方服務順暢協作，大幅降低維護成本。設計 RESTful API 時，網址應該以名詞表示資源（例如 /api/posts），並透過 HTTP 方法區分操作：GET 讀取、POST 新增、PUT 或 PATCH 更新、DELETE 刪除，避免在網址中混雜動詞。

回應格式應保持一致，並正確運用 HTTP 狀態碼，例如 200 代表成功、201 代表建立完成、400 表示請求參數錯誤、401/403 處理認證與授權失敗、404 表示找不到資源。對於大型專案，建議在路徑中加入版本號（如 /api/v1/），並提供分頁、篩選與清楚的錯誤訊息格式，同時規劃好速率限制與金鑰管理，才能確保系統長期穩定擴充。'),
  (5, 'css-flexbox-layout', 'CSS Flexbox 佈局技巧', 'Eva', 'CSS Flexbox 是一維排版利器，專門解決水平或垂直方向的對齊與空間分配問題。只要在父容器設定 display: flex，所有子元素就會沿著主軸（main axis）排列。透過 flex-direction 可以切換列或欄方向，justify-content 控制主軸對齊，align-items 則負責交錯軸的置中或拉伸。

實務上，導覽列左右分散對齊、按鈕內圖示與文字垂直置中、以及表單輸入框與送出鈕並排，都是 Flexbox 最擅長的場景。搭配 flex-wrap: wrap 與 gap 屬性，元素在螢幕變窄時會自動換行並保持固定間距。若遇到二維卡片格線，則建議改用 CSS Grid，兩者互補能讓現代響應式排版既乾淨又好維護。'),
  (6, 'react-hooks-guide', 'React Hooks 全攻略', 'Frank', 'React Hooks 讓函式元件也能擁有狀態管理與生命週期能力，成為現代 React 開發的核心模式。最常用的 useState 用來保存會隨互動改變的資料，每次呼叫更新函式都會觸發元件重新渲染；useEffect 則用來處理副作用，例如呼叫 API、訂閱事件或同步瀏覽器標題，並務必正確填寫相依陣列以避免無窮迴圈。

當元件變複雜時，可以透過 useMemo 與 useCallback 避免不必要的重複計算與子元件重繪，但應先量測效能再優化。更實用的技巧是將重複的資料抓取或表單邏輯抽成自訂 Hook（例如 useFetchPosts），讓多個頁面共用同一套邏輯，同時保持 UI 元件單純好測試。'),
  (7, 'tailwindcss-styling', 'TailwindCSS 快速上手', 'Grace', 'TailwindCSS 採用 Utility-First（實用類別優先）的設計理念，開發者不需頻繁在 HTML 與 CSS 檔案之間來回切換，直接透過語意化的工具類別就能快速完成間距、字級、色彩與響應式斷點設定。例如使用 sm:、md:、lg: 前綴，幾行類別就能讓卡片列表從單欄平滑過渡到多欄格線。

新版 Tailwind CSS v4 更進一步簡化設定流程，改採 CSS-first 架構，不再需要繁瑣的設定檔，透過 @theme 區塊即可集中管理品牌色與設計變數。實作時建議搭配 80/20 原則：高度重複的按鈕、卡片或表單欄位可抽成共用元件類別，既保留快速開發的彈性，也能維持全站視覺風格的一致性。'),
  (8, 'database-optimization', '資料庫優化秘訣', 'Henry', '當應用程式的使用者與資料量逐漸成長，資料庫往往是最早出現效能瓶頸的地方。優化的第一步是建立合適的索引（Index），針對常出現在 WHERE 條件、JOIN 關聯或 ORDER BY 排序的欄位加上索引，能將全表掃描轉為快速查詢；但索引並非越多越好，過多索引會拖慢寫入速度並佔用額外空間。

其次，寫查詢語句時應避免 SELECT *，只挑選前端真正需要的欄位，並善用分頁（LIMIT/OFFSET 或游標分頁）減少一次傳輸的資料量。對於讀取遠多於寫入的熱門資料，可搭配快取機制減輕資料庫壓力；並定期透過 EXPLAIN 分析慢查詢計畫，找出真正耗時的步驟對症下藥。'),
  (9, 'docker-deployment', 'Docker 部署入門', 'Ivy', '在開發與上線過程中，最常見的困擾就是「在我電腦明明可以跑，放到伺服器就壞掉」。Docker 透過容器化技術，將應用程式、執行環境、系統函式庫與設定檔打包成一致的映像檔（Image），確保本機開發、測試機與雲端正式環境的行為完全相同。

撰寫 Dockerfile 時，建議選擇輕量化的基礎映像檔（如 python:3.10-slim），並善用層級快取：先複製 requirements.txt 安裝依賴，再複製程式碼，能大幅縮短每次重建的時間。若專案同時包含前端、後端與資料庫，則可使用 Docker Compose 一鍵啟動多個容器並管理內部網路，讓團隊新成員幾分鐘內就能建立完整開發環境。'),
  (10, 'fastapi-tutorial', 'FastAPI 實戰教學', 'Jack', 'FastAPI 是近年成長最快的 Python Web 框架，主打高效能、開發體驗流暢與自動產生 API 文件。它建立在 Starlette 與 Pydantic 之上，只要在函式參數加上 Python 型別提示，FastAPI 就會自動完成請求資料驗證、型別轉換與錯誤回應，大幅減少重複的防呆程式碼。

啟動服務後，直接開啟 /docs 就能看到互動式的 Swagger UI 文件，方便前端工程師或初學者即時測試每個端點。在實務架構中，建議透過 APIRouter 依功能拆分路由、使用 .env 管理資料庫與第三方 API 金鑰，並設定適當的 CORS 規則與統一的 HTTPException 錯誤處理，就能快速打造出可維護的現代後端服務。')
on conflict (id) do update set
  slug = excluded.slug,
  title = excluded.title,
  author = excluded.author,
  content = excluded.content;

-- 3) 開啟 RLS，只允許前端（anon）與登入使用者讀取，不開放公開寫入
alter table public.posts enable row level security;

drop policy if exists "Allow public read posts" on public.posts;
create policy "Allow public read posts"
  on public.posts
  for select
  to anon, authenticated
  using (true);

-- 4) 通知 PostgREST 重新載入 schema 快取
select pg_notify('pgrst', 'reload schema');
