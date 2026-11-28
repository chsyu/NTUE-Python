const contentEl = document.querySelector('#content');
const aiPanelEl = document.querySelector('#ai-panel');
const summaryBtn = document.querySelector('#summary-btn');
const summaryStatusEl = document.querySelector('#summary-status');
const summaryResultEl = document.querySelector('#summary-result');

const params = new URLSearchParams(location.search);
const slug = params.get('slug');
const API_BASE = 'http://127.0.0.1:5000/api/posts';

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
  // API 回傳為純文字，用 textContent 即可安全呈現
  bodyEl.textContent = body;

  article.append(heading, meta, bodyEl);
  contentEl.replaceChildren(article);
};

const generateSummary = async () => {
  if (!slug) return;

  summaryBtn.disabled = true;
  summaryBtn.textContent = '產生中…';
  setSummaryStatus('正在請 FastAPI 後端呼叫 Groq 產生摘要…');
  summaryResultEl.classList.add('hidden');

  try {
    const { data } = await axios.post(
      `${API_BASE}/${encodeURIComponent(slug)}/summary`,
      {},
      { timeout: 60_000 }
    );

    const summary = data?.summary?.trim();
    if (!summary) {
      throw new Error('後端未回傳摘要內容');
    }

    // 用 textContent 顯示模型輸出，避免 XSS
    summaryResultEl.textContent = summary;
    summaryResultEl.classList.remove('hidden');
    setSummaryStatus('摘要產生完成。');
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    setSummaryStatus(`產生失敗：${detail}`, 'error');
    console.error('摘要產生錯誤', err);
  } finally {
    summaryBtn.disabled = false;
    summaryBtn.textContent = '產生 AI 摘要';
  }
};

summaryBtn.addEventListener('click', generateSummary);

if (!slug) {
  document.title = '參數缺失';
  setMessage('缺少 slug', 'error');
} else {
  try {
    setMessage('載入中…');
    const { data: post } = await axios.get(
      `${API_BASE}/${encodeURIComponent(slug)}`,
      { timeout: 10_000 }
    );

    if (post?.error) {
      document.title = '找不到文章';
      setMessage(post.error, 'error');
    } else {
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
