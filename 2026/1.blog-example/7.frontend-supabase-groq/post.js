import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const contentEl = document.querySelector('#content');
const aiPanelEl = document.querySelector('#ai-panel');
const groqKeyInput = document.querySelector('#groq-key-input');
const summaryBtn = document.querySelector('#summary-btn');
const summaryStatusEl = document.querySelector('#summary-status');
const summaryResultEl = document.querySelector('#summary-result');

const params = new URLSearchParams(location.search);
const slug = params.get('slug');
const REST_ENDPOINT = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/posts`;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-20b';
const STORAGE_KEY = 'demo_groq_api_key';

// Supabase PostgREST 需同時帶 apikey 與 Authorization 標頭
const supabaseHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

let currentPost = null;

const setMessage = (text, tone = 'muted') => {
  contentEl.replaceChildren();
  const p = document.createElement('p');
  p.className = tone === 'error' ? 'text-rose-600' : 'text-slate-500';
  p.textContent = text;
  contentEl.appendChild(p);
};

const setSummaryStatus = (text, tone = 'muted') => {
  summaryStatusEl.textContent = text;
  summaryStatusEl.className =
    tone === 'error' ? 'mt-3 text-sm text-rose-600' : 'mt-3 text-sm text-slate-500';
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

const generateSummary = async () => {
  if (!currentPost) return;

  const apiKey = groqKeyInput.value.trim();
  if (!apiKey) {
    setSummaryStatus('請先輸入你的 Groq API Key。', 'error');
    groqKeyInput.focus();
    return;
  }

  // 暫存在目前分頁的 sessionStorage，方便切文章時不用重複貼上
  sessionStorage.setItem(STORAGE_KEY, apiKey);

  summaryBtn.disabled = true;
  summaryBtn.textContent = '產生中…';
  setSummaryStatus('正在呼叫 Groq 產生摘要…');
  summaryResultEl.classList.add('hidden');

  try {
    const { data } = await axios.post(
      GROQ_URL,
      {
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content:
              '你是一位文章摘要助手。請用繁體中文（台灣用語）將文章整理成 3 點精簡重點，每點一行，不需額外開場白。',
          },
          {
            role: 'user',
            content: `標題：${currentPost.title}\n內容：${currentPost.content}`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 60_000,
      }
    );

    const summary = data?.choices?.[0]?.message?.content?.trim();
    if (!summary) {
      throw new Error('模型未回傳摘要內容');
    }

    // 用 textContent 顯示模型輸出，避免 XSS
    summaryResultEl.textContent = summary;
    summaryResultEl.classList.remove('hidden');
    setSummaryStatus('摘要產生完成。');
  } catch (err) {
    const detail = err.response?.data?.error?.message || err.message;
    setSummaryStatus(`產生失敗：${detail}`, 'error');
    console.error('摘要產生錯誤', err);
  } finally {
    summaryBtn.disabled = false;
    summaryBtn.textContent = '產生 AI 摘要';
  }
};

// 還原同一分頁已輸入過的金鑰
const savedKey = sessionStorage.getItem(STORAGE_KEY);
if (savedKey) {
  groqKeyInput.value = savedKey;
}

summaryBtn.addEventListener('click', generateSummary);

if (!slug) {
  document.title = '參數缺失';
  setMessage('缺少 slug', 'error');
} else {
  try {
    setMessage('載入中…');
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
      currentPost = post;
      document.title = post.title || '文章';
      renderArticle(post);
      aiPanelEl.classList.remove('hidden');
    }
  } catch (err) {
    document.title = '找不到文章';
    setMessage(`載入失敗或找不到文章：${err.message}`, 'error');
    console.error('單篇載入錯誤', err);
  }
}
