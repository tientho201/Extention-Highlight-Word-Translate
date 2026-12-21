'use strict';

/**
 * options.js — AI Summarize Settings (Limn Word Translate)
 *
 * Lets the user pick ONE active AI provider for the "Tóm tắt" (Summarize)
 * feature and paste their OWN API key for it (BYOK — Bring Your Own Key).
 *
 * Storage shape (chrome.storage.local):
 *   summarizeProvider: "gemini" | "openai" | "deepseek" | "groq" | "claude" | ""
 *   summarizeApiKeys:  { gemini: "", openai: "", deepseek: "", groq: "", claude: "" }
 *   summarizeModels:   { gemini: "", openai: "", deepseek: "", groq: "", claude: "" }
 *
 * Keys and model overrides for ALL providers are kept in storage simultaneously
 * so switching the combobox back and forth never loses them — only the provider
 * selected in `summarizeProvider` is actually used by background.js. An empty
 * model override means "use the provider's defaultModel" (defined below).
 */

// ── Provider metadata (instructions shown when selected) ─────────────────

const PROVIDERS = {
  gemini: {
    label: 'Google Gemini',
    emoji: '✨',
    doc: 'https://aistudio.google.com/apikey',
    freeNote: 'Có tier miễn phí với hạn mức (rate-limit) khá cao.',
    placeholder: 'AIzaSy...',
    defaultModel: 'gemini-3.8-flash',
    steps: [
      'Truy cập <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>.',
      'Đăng nhập bằng tài khoản Google của bạn.',
      'Bấm <strong>“Create API key”</strong> → chọn hoặc tạo một Project.',
      'Copy API Key (dạng <code>AIzaSy...</code>) và dán vào ô bên dưới.',
    ],
  },
  openai: {
    label: 'OpenAI (GPT)',
    emoji: '🟢',
    doc: 'https://platform.openai.com/api-keys',
    freeNote: 'Cần thêm phương thức thanh toán; tính phí theo dung lượng sử dụng (rất rẻ với các model phổ thông).',
    placeholder: 'sk-...',
    defaultModel: 'gpt-6-luna',
    steps: [
      'Truy cập <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">OpenAI API Keys</a>.',
      'Đăng nhập hoặc đăng ký tài khoản OpenAI.',
      'Bấm <strong>“Create new secret key”</strong>, đặt tên gợi nhớ rồi bấm Create.',
      'Copy key (dạng <code>sk-...</code>) — chỉ hiển thị <strong>1 lần duy nhất</strong>, dán ngay vào ô bên dưới.',
    ],
  },
  deepseek: {
    label: 'DeepSeek',
    emoji: '🐳',
    doc: 'https://platform.deepseek.com/api_keys',
    freeNote: 'Tài khoản mới thường được tặng credit dùng thử miễn phí.',
    placeholder: 'sk-...',
    defaultModel: 'deepseek-flash',
    steps: [
      'Truy cập <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">DeepSeek Platform</a>.',
      'Đăng ký hoặc đăng nhập tài khoản.',
      'Bấm <strong>“Create new API key”</strong>.',
      'Copy key rồi dán vào ô bên dưới.',
    ],
  },
  groq: {
    label: 'Groq',
    emoji: '⚡',
    doc: 'https://console.groq.com/keys',
    freeNote: 'Miễn phí, tốc độ phản hồi cực nhanh (chạy trên chip LPU); có giới hạn rate-limit.',
    placeholder: 'gsk_...',
    defaultModel: 'openai/gpt-oss-120b',
    steps: [
      'Truy cập <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq Console</a>.',
      'Đăng nhập bằng Google / GitHub / Email.',
      'Bấm <strong>“Create API Key”</strong>, đặt tên rồi Submit.',
      'Copy key (dạng <code>gsk_...</code>) rồi dán vào ô bên dưới.',
    ],
  },
  claude: {
    label: 'Anthropic Claude',
    emoji: '🟠',
    doc: 'https://console.anthropic.com/settings/keys',
    freeNote: 'Cần nạp tiền tối thiểu để sử dụng (không có tier miễn phí lâu dài).',
    placeholder: 'sk-ant-...',
    defaultModel: 'claude-haiku-5-5',
    steps: [
      'Truy cập <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">Anthropic Console</a>.',
      'Đăng nhập hoặc đăng ký tài khoản Anthropic.',
      'Bấm <strong>“Create Key”</strong>, đặt tên rồi Create.',
      'Copy key (dạng <code>sk-ant-...</code>) rồi dán vào ô bên dưới.',
    ],
  },
};

// ── State ──────────────────────────────────────────────────────────────

let apiKeys = { gemini: '', openai: '', deepseek: '', groq: '', claude: '' };
let apiModels = { gemini: '', openai: '', deepseek: '', groq: '', claude: '' };
let modelCache = { gemini: null, openai: null, deepseek: null, groq: null, claude: null };
let modelListRequestId = 0;
let keyModelFetchTimer = null;
let hintTimeout = null;
let modelHintTimeout = null;

// ── DOM references ───────────────────────────────────────────────────────

const providerSelect  = document.getElementById('provider-select');
const providerPanel   = document.getElementById('provider-panel');
const emptyState      = document.getElementById('empty-state');
const providerEmoji   = document.getElementById('provider-emoji');
const providerTitle   = document.getElementById('provider-title');
const providerFreeNote= document.getElementById('provider-free-note');
const providerDocLink = document.getElementById('provider-doc-link');
const providerSteps   = document.getElementById('provider-steps');
const apiKeyInput     = document.getElementById('api-key-input');
const apiKeyHint      = document.getElementById('api-key-hint');
const modelSelect     = document.getElementById('model-select');
const modelRefreshBtn = document.getElementById('model-refresh');
const modelListHint   = document.getElementById('model-list-hint');
const modelInput      = document.getElementById('model-input');
const modelHint       = document.getElementById('model-hint');

const DEFAULT_HINT = 'Key được lưu cục bộ trên máy bạn (chrome.storage.local) — không đi qua bất kỳ máy chủ trung gian nào của extension.';
const modelDefaultHint = meta =>
  `Chọn "Mặc định" (hoặc để trống ô tùy chỉnh) để dùng model mặc định: ${meta.defaultModel}`;

function resetModelHint(meta) {
  modelHint.textContent = modelDefaultHint(meta);
  modelHint.classList.remove('saved');
}

function setModelListHint(text, isError = false) {
  modelListHint.textContent = text;
  modelListHint.classList.toggle('error', isError);
}

function flashModelHint(providerKey, value) {
  const meta = PROVIDERS[providerKey];
  modelHint.textContent = value
    ? `✓ Đã lưu model: ${value}`
    : `✓ Đang dùng model mặc định: ${meta.defaultModel}`;
  modelHint.classList.add('saved');
  clearTimeout(modelHintTimeout);
  modelHintTimeout = setTimeout(() => resetModelHint(meta), 2500);
}

function renderModelOptions(providerKey) {
  const meta = PROVIDERS[providerKey];
  if (!meta) return;

  const current = apiModels[providerKey] ?? '';
  const models = Array.isArray(modelCache[providerKey]) ? modelCache[providerKey] : [];

  modelSelect.innerHTML = '';

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = `Mặc định (${meta.defaultModel})`;
  modelSelect.appendChild(defaultOption);

  for (const id of models) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = id;
    modelSelect.appendChild(option);
  }

  if (current && !models.includes(current)) {
    const customOption = document.createElement('option');
    customOption.value = current;
    customOption.textContent = `Tùy chỉnh: ${current}`;
    customOption.dataset.custom = '1';
    modelSelect.appendChild(customOption);
  }

  modelSelect.value = current;
  modelInput.value = current;
  if (modelSelect.value !== current) modelSelect.value = '';
}

function syncModelSelectWithInput(value) {
  modelSelect.querySelectorAll('option[data-custom="1"]').forEach(option => {
    if (option.value !== value) option.remove();
  });

  if (!value) {
    modelSelect.value = '';
    return;
  }

  if ([...modelSelect.options].some(option => option.value === value)) {
    modelSelect.value = value;
    return;
  }

  let customOption = modelSelect.querySelector('option[data-custom="1"]');
  if (!customOption) {
    customOption = document.createElement('option');
    customOption.dataset.custom = '1';
    modelSelect.appendChild(customOption);
  }
  customOption.value = value;
  customOption.textContent = `Tùy chỉnh: ${value}`;
  modelSelect.value = value;
}

function loadModelList(providerKey, { force = false } = {}) {
  const meta = PROVIDERS[providerKey];
  if (!meta) return;

  const key = (apiKeys[providerKey] || '').trim();
  const requestId = ++modelListRequestId;

  if (!key) {
    renderModelOptions(providerKey);
    setModelListHint('Nhập API Key để tải danh sách model từ nhà cung cấp.');
    return;
  }

  if (!force && Array.isArray(modelCache[providerKey])) {
    renderModelOptions(providerKey);
    setModelListHint(modelCache[providerKey].length
      ? `Đã tải ${modelCache[providerKey].length} model từ ${meta.label}.`
      : `${meta.label} không trả về model khả dụng nào — hãy nhập model tùy chỉnh.`);
    return;
  }

  renderModelOptions(providerKey);
  setModelListHint(`Đang tải danh sách model từ ${meta.label}…`);

  chrome.runtime.sendMessage({ type: 'LIST_MODELS', provider: providerKey, apiKey: key }, response => {
    if (requestId !== modelListRequestId || providerSelect.value !== providerKey) return;

    if (chrome.runtime.lastError || !response) {
      setModelListHint('Không thể kết nối tiện ích để tải danh sách model.', true);
      return;
    }
    if (!response.ok) {
      setModelListHint(`Không tải được danh sách model: ${response.error}`, true);
      return;
    }

    modelCache[providerKey] = Array.isArray(response.models) ? response.models : [];
    renderModelOptions(providerKey);
    setModelListHint(modelCache[providerKey].length
      ? `Đã tải ${modelCache[providerKey].length} model từ ${meta.label}. Chọn ở danh sách hoặc nhập model tùy chỉnh.`
      : `${meta.label} không trả về model khả dụng nào — hãy nhập model tùy chỉnh.`);
  });
}

// ── Render ────────────────────────────────────────────────────────────────

function renderProviderPanel(providerKey) {
  const meta = PROVIDERS[providerKey];

  if (!meta) {
    clearTimeout(keyModelFetchTimer);
    modelListRequestId++;
    providerPanel.hidden = true;
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  providerPanel.hidden = false;

  providerEmoji.textContent = meta.emoji;
  providerTitle.textContent = meta.label;
  providerFreeNote.textContent = meta.freeNote;
  providerDocLink.href = meta.doc;

  providerSteps.innerHTML = meta.steps.map(step => `<li>${step}</li>`).join('');

  apiKeyInput.placeholder = meta.placeholder;
  apiKeyInput.value = apiKeys[providerKey] ?? '';
  apiKeyHint.textContent = DEFAULT_HINT;
  apiKeyHint.classList.remove('saved');

  clearTimeout(modelHintTimeout);
  clearTimeout(keyModelFetchTimer);
  renderModelOptions(providerKey);
  resetModelHint(meta);
  loadModelList(providerKey);
}

// ── Init ────────────────────────────────────────────────────────────────

chrome.storage.local.get(['summarizeProvider', 'summarizeApiKeys', 'summarizeModels'], data => {
  apiKeys = { ...apiKeys, ...(data.summarizeApiKeys || {}) };
  apiModels = { ...apiModels, ...(data.summarizeModels || {}) };
  const provider = data.summarizeProvider || '';
  providerSelect.value = provider;
  renderProviderPanel(provider);
});

// ── Events ──────────────────────────────────────────────────────────────

providerSelect.addEventListener('change', () => {
  const provider = providerSelect.value;
  chrome.storage.local.set({ summarizeProvider: provider });
  renderProviderPanel(provider);
});

apiKeyInput.addEventListener('input', () => {
  const provider = providerSelect.value;
  if (!provider) return;

  const value = apiKeyInput.value.trim();
  apiKeys[provider] = value;
  chrome.storage.local.set({ summarizeApiKeys: apiKeys });

  apiKeyHint.textContent = value ? '✓ Đã lưu API Key thành công!' : 'Đã xoá API Key.';
  apiKeyHint.classList.add('saved');
  clearTimeout(hintTimeout);
  hintTimeout = setTimeout(() => {
    apiKeyHint.textContent = DEFAULT_HINT;
    apiKeyHint.classList.remove('saved');
  }, 2500);
});

apiKeyInput.addEventListener('change', () => {
  const provider = providerSelect.value;
  if (!provider) return;
  modelCache[provider] = null;
  renderModelOptions(provider);
  setModelListHint('API Key đã thay đổi — đang tải lại danh sách model…');
  clearTimeout(keyModelFetchTimer);
  keyModelFetchTimer = setTimeout(() => {
    if (providerSelect.value === provider) loadModelList(provider, { force: true });
  }, 350);
});

modelRefreshBtn.addEventListener('click', () => {
  const provider = providerSelect.value;
  if (!provider) return;
  clearTimeout(keyModelFetchTimer);
  loadModelList(provider, { force: true });
});

modelSelect.addEventListener('change', () => {
  const provider = providerSelect.value;
  if (!provider) return;

  const value = modelSelect.value;
  apiModels[provider] = value;
  modelInput.value = value;
  syncModelSelectWithInput(value);
  chrome.storage.local.set({ summarizeModels: apiModels });
  flashModelHint(provider, value);
});

modelInput.addEventListener('input', () => {
  const provider = providerSelect.value;
  if (!provider) return;

  const value = modelInput.value.trim();
  apiModels[provider] = value;
  chrome.storage.local.set({ summarizeModels: apiModels });
  syncModelSelectWithInput(value);
  flashModelHint(provider, value);
});
