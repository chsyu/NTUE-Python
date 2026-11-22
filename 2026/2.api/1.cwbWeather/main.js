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
  statusEl.classList.remove('hidden', 'text-red-600');
  statusEl.classList.add('text-stone-500');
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

    statusEl.classList.add('hidden');
    contentEl.classList.remove('hidden');
    contentEl.innerHTML = `
      <p class="text-sm text-stone-500">${city}</p>
      <p class="mt-3 text-3xl font-semibold tracking-tight">${condition}</p>
      <p class="mt-4 flex items-end gap-1">
        <span class="text-5xl font-semibold leading-none tracking-tight">${temp}</span>
        <span class="pb-1 text-xl text-stone-500">°C</span>
        <span class="ms-2 pb-1 text-sm text-stone-400">最低溫</span>
      </p>
      <p class="mt-4 text-sm text-stone-400">${period}</p>
    `;
  } catch (err) {
    statusEl.textContent = err?.message || '讀取失敗';
    statusEl.classList.remove('text-stone-500');
    statusEl.classList.add('text-red-600');
    console.error('[cwb]', err);
  } finally {
    refreshBtn.disabled = false;
  }
};

citySelect.addEventListener('change', loadWeather);
refreshBtn.addEventListener('click', loadWeather);
loadWeather();
