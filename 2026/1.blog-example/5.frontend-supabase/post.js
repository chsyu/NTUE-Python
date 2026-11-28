import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const contentEl = document.querySelector('#content');
const params = new URLSearchParams(location.search);
const slug = params.get('slug');
const REST_ENDPOINT = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/posts`;

// Supabase PostgREST 需同時帶 apikey 與 Authorization 標頭
const supabaseHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

const setMessage = (text, tone = 'muted') => {
  contentEl.replaceChildren();
  const p = document.createElement('p');
  p.className = tone === 'error' ? 'text-rose-600' : 'text-slate-500';
  p.textContent = text;
  contentEl.appendChild(p);
};

const renderArticle = (post) => {
  const { author = '', title = '無標題', content = '', html = '' } = post;
  const body = content || html;

  const article = document.createElement('article');
  article.className = 'rounded-xl border border-slate-200 bg-white p-5 shadow-xs';

  const heading = document.createElement('h1');
  heading.className = 'text-2xl font-bold md:text-3xl';
  heading.textContent = title;

  const meta = document.createElement('p');
  meta.className = 'mt-1 text-sm text-slate-600';
  meta.textContent = `作者：${author}`;

  const bodyEl = document.createElement('p');
  bodyEl.className = 'prose prose-slate mt-4 max-w-none whitespace-pre-wrap';
  // 資料庫回傳為純文字，用 textContent 即可安全呈現
  bodyEl.textContent = body;

  article.append(heading, meta, bodyEl);
  contentEl.replaceChildren(article);
};

if (!slug) {
  document.title = '參數缺失';
  setMessage('缺少 slug', 'error');
} else {
  try {
    setMessage('載入中…');
    // PostgREST 預設回傳陣列，加上 limit=1 取單筆文章
    const { data: rows } = await axios.get(REST_ENDPOINT, {
      params: {
        select: 'id,slug,title,author,content',
        slug: `eq.${slug}`,
        limit: 1,
      },
      headers: supabaseHeaders,
      timeout: 10_000,
    });

    const post = Array.isArray(rows) ? rows[0] : null;
    if (!post) {
      document.title = '找不到文章';
      setMessage('找不到文章', 'error');
    } else {
      document.title = post.title || '文章';
      renderArticle(post);
    }
  } catch (err) {
    document.title = '找不到文章';
    setMessage(`載入失敗或找不到文章：${err.message}`, 'error');
    console.error('單篇載入錯誤', err);
  }
}
