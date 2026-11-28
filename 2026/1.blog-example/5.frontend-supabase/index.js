import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const listEl = document.querySelector('#list');
const REST_ENDPOINT = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/posts`;

// Supabase PostgREST 需同時帶 apikey 與 Authorization 標頭
const supabaseHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

const setMessage = (text, tone = 'muted') => {
  listEl.replaceChildren();
  const p = document.createElement('p');
  p.className = tone === 'error' ? 'text-rose-600' : 'text-slate-500';
  p.textContent = text;
  listEl.appendChild(p);
};

const createCard = (post) => {
  const { author = '', title = '無標題', slug = '' } = post;
  const link = document.createElement('a');
  link.href = `./post.html?slug=${encodeURIComponent(slug)}`;
  link.className =
    'block rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md';

  const heading = document.createElement('h2');
  heading.className = 'line-clamp-2 text-lg font-semibold';
  heading.textContent = title;

  const meta = document.createElement('p');
  meta.className = 'mt-1 text-sm text-slate-600';
  meta.textContent = `作者：${author}`;

  link.append(heading, meta);
  return link;
};

try {
  setMessage('載入中…');
  const { data: posts } = await axios.get(REST_ENDPOINT, {
    params: {
      select: 'id,slug,title,author',
      order: 'id.asc',
    },
    headers: supabaseHeaders,
    timeout: 10_000,
  });

  if (!Array.isArray(posts) || posts.length === 0) {
    setMessage('目前沒有文章。');
  } else {
    // 用 createElement 組卡片，避免 title/author 含特殊字元時的 XSS 風險
    listEl.replaceChildren(...posts.map((post) => createCard(post)));
  }
} catch (err) {
  setMessage(`讀取失敗：${err.message}`, 'error');
  console.error('列表載入錯誤', err);
}
