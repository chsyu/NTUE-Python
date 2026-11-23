import { GROQ_API_KEY } from './config.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// llama-3.1-8b-instant 已於 2026-08-16 對免費／開發者方案下線，改用官方建議替代模型
const DEFAULT_MODEL = 'openai/gpt-oss-20b';

const SYSTEM_PROMPT = {
  role: 'system',
  content:
    '你是一位友善的助理，請用繁體中文（台灣用語）簡潔、有條理地回答。',
};

/** @type {{ role: 'user' | 'assistant', content: string }[]} */
let rows = [];
let sending = false;

const messagesEl = document.querySelector('#messages');
const emptyEl = document.querySelector('#empty');
const errorEl = document.querySelector('#error');
const inputEl = document.querySelector('#input');
const sendBtn = document.querySelector('#send-btn');
const clearBtn = document.querySelector('#clear-btn');

const sendGroqChat = async (messages) => {
  if (!GROQ_API_KEY || GROQ_API_KEY === 'YOUR_GROQ_API_KEY_HERE') {
    throw new Error('請先在 config.js 填入 GROQ_API_KEY');
  }

  try {
    const { data } = await axios.post(
      GROQ_URL,
      { model: DEFAULT_MODEL, messages },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 120_000,
      }
    );
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('回應格式異常');
    }
    return content.trim();
  } catch (e) {
    if (e.response) {
      const msg =
        e.response?.data?.error?.message ||
        e.message ||
        `請求失敗（${e.response?.status ?? '?'}）`;
      throw new Error(msg);
    }
    throw e;
  }
};

const setError = (message) => {
  errorEl.textContent = message || '';
  errorEl.classList.toggle('hidden', !message);
};

const updateSendButton = () => {
  sendBtn.disabled = sending || !inputEl.value.trim();
  sendBtn.textContent = sending ? '…' : '送出';
};

// 介面示範用：直接拼 HTML，教學上較直覺（正式專案請改用 textContent）
const renderMessages = () => {
  if (rows.length === 0) {
    emptyEl.classList.remove('hidden');
    messagesEl.querySelectorAll('[data-bubble]').forEach((el) => el.remove());
    return;
  }

  emptyEl.classList.add('hidden');
  messagesEl.querySelectorAll('[data-bubble]').forEach((el) => el.remove());

  messagesEl.insertAdjacentHTML(
    'beforeend',
    rows
      .map(({ role, content }) => {
        const isUser = role === 'user';
        return `
          <div data-bubble="1" class="mb-3 flex px-4 ${isUser ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[85%] rounded-2xl px-3 py-2 text-base whitespace-pre-wrap ${
              isUser ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900'
            }">${content}</div>
          </div>`;
      })
      .join('')
  );

  messagesEl.scrollTop = messagesEl.scrollHeight;
};

const send = async () => {
  const trimmed = inputEl.value.trim();
  if (!trimmed || sending) return;

  setError(null);
  inputEl.value = '';
  rows = [...rows, { role: 'user', content: trimmed }];
  renderMessages();
  sending = true;
  updateSendButton();
  inputEl.disabled = true;

  try {
    const reply = await sendGroqChat([SYSTEM_PROMPT, ...rows]);
    rows = [...rows, { role: 'assistant', content: reply }];
    renderMessages();
  } catch (e) {
    setError(e instanceof Error ? e.message : '發生錯誤');
  } finally {
    sending = false;
    inputEl.disabled = false;
    updateSendButton();
    inputEl.focus();
  }
};

const clearChat = () => {
  rows = [];
  setError(null);
  renderMessages();
  updateSendButton();
  inputEl.focus();
};

inputEl.addEventListener('input', updateSendButton);

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});

sendBtn.addEventListener('click', send);
clearBtn.addEventListener('click', clearChat);

updateSendButton();
renderMessages();
