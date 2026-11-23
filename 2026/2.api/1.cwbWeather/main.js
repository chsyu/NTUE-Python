import { CWB_API_KEY } from './config.js';

const CWB_URL = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore/F-C0032-001';

const citySelect = document.querySelector('#city-select');
const statusEl = document.querySelector('#status');
const contentEl = document.querySelector('#content');
const refreshBtn = document.querySelector('#refresh-btn');

const loadWeather = async () => {
  const city = citySelect.value;

  refreshBtn.disabled = true;
  statusEl.textContent = '載入中…';
  statusEl.classList.remove('hidden');
  contentEl.classList.add('hidden');

  try {
    const { data: json } = await axios.get(CWB_URL, {
      params: {
        Authorization: CWB_API_KEY,
        locationName: city,
      },
      timeout: 15_000,
    });

    const place = json?.records?.location?.[0];
    const elements = place?.weatherElement ?? [];
    const wx = elements.find((el) => el.elementName === 'Wx')?.time?.[0];
    const minT = elements.find((el) => el.elementName === 'MinT')?.time?.[0];

    if (!wx || !minT) {
      throw new Error('回應格式異常');
    }

    const condition = wx.parameter?.parameterName ?? '—';
    const temp = minT.parameter?.parameterName ?? '—';
    const period =
      wx.startTime && wx.endTime
        ? `預報時段：${wx.startTime} ～ ${wx.endTime}`
        : '';

    // 介面示範用：直接拼 HTML，教學上較直覺
    statusEl.classList.add('hidden');
    contentEl.classList.remove('hidden');
    contentEl.innerHTML = `
      <p class="text-sm text-stone-500">${city}</p>
      <p class="mt-3 text-3xl font-semibold">${condition}</p>
      <p class="mt-4 text-5xl font-semibold">${temp}<span class="text-xl text-stone-500"> °C</span></p>
      <p class="mt-4 text-sm text-stone-400">${period}</p>
    `;
  } catch (err) {
    statusEl.textContent = err?.message || '讀取失敗';
    console.error('[cwb]', err);
  } finally {
    refreshBtn.disabled = false;
  }
};

citySelect.addEventListener('change', loadWeather);
refreshBtn.addEventListener('click', loadWeather);
loadWeather();
