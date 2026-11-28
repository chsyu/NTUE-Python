import { GROQ_API_KEY } from './config.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-20b';
const SYSTEM_PROMPT = {
  role: 'system',
  content: '你是一位友善的助理，請用繁體中文（台灣用語）簡潔回答。',
};

// 保存多輪對話歷史，讓模型記得上下文
let messages = [SYSTEM_PROMPT];

const messagesEl = document.querySelector('#messages');
const formEl = document.querySelector('#chat-form');
const inputEl = document.querySelector('#input');
const sendBtn = document.querySelector('#send-btn');
const clearBtn = document.querySelector('#clear-btn');

// 呼叫 Groq Chat Completions API
const askGroq = async (history) => {
  const { data } = await axios.post(
    GROQ_URL,
    { model: MODEL, messages: history },
    { headers: { Authorization: `Bearer ${GROQ_API_KEY}` } }
  );
  return data.choices[0].message.content.trim();
};

// 將單則訊息加入畫面（DEMO 用 innerHTML 較直覺，正式專案請改用 textContent 防範 XSS）
const appendMessage = (role, text) => {
  const isUser = role === 'user';
  messagesEl.innerHTML += `
    <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
      <p class="max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${
        isUser ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900'
      }">${text}</p>
    </div>`;
  messagesEl.scrollTop = messagesEl.scrollHeight;
};

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;

  inputEl.value = '';
  messages.push({ role: 'user', content: text });
  appendMessage('user', text);

  // 等待回應時鎖定輸入，避免重複送出
  inputEl.disabled = true;
  sendBtn.disabled = true;
  sendBtn.textContent = '…';

  try {
    const reply = await askGroq(messages);
    messages.push({ role: 'assistant', content: reply });
    appendMessage('assistant', reply);
  } catch (err) {
    const msg = err.response?.data?.error?.message ?? err.message;
    appendMessage('assistant', `發生錯誤：${msg}`);
  } finally {
    inputEl.disabled = false;
    sendBtn.disabled = false;
    sendBtn.textContent = '送出';
    inputEl.focus();
  }
});

clearBtn.addEventListener('click', () => {
  messages = [SYSTEM_PROMPT];
  messagesEl.replaceChildren();
  inputEl.focus();
});
