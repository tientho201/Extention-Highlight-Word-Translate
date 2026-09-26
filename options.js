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
 *
 * Keys for ALL providers are kept in storage simultaneously so switching the
 * combobox back and forth never loses a previously-entered key — only the
 * provider selected in `summarizeProvider` is actually used by background.js.
 */

// ── Provider metadata (instructions shown when selected) ─────────────────

const PROVIDERS = {
  gemini: {
    label: 'Google Gemini',
    emoji: '✨',
    doc: 'https://aistudio.google.com/apikey',
    freeNote: 'Có tier miễn phí với hạn mức (rate-limit) khá cao — dùng model Gemini 2.5 Flash.',
    placeholder: 'AIzaSy...',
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
    freeNote: 'Cần thêm phương thức thanh toán; tính phí theo dung lượng sử dụng (rất rẻ với model mini).',
    placeholder: 'sk-...',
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
let hintTimeout = null;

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

const DEFAULT_HINT = 'Key được lưu cục bộ trên máy bạn (chrome.storage.local) — không đi qua bất kỳ máy chủ trung gian nào của extension.';

// ── Render ────────────────────────────────────────────────────────────────

function renderProviderPanel(providerKey) {
  const meta = PROVIDERS[providerKey];

  if (!meta) {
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
}

// ── Init ────────────────────────────────────────────────────────────────

chrome.storage.local.get(['summarizeProvider', 'summarizeApiKeys'], data => {
  apiKeys = { ...apiKeys, ...(data.summarizeApiKeys || {}) };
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
