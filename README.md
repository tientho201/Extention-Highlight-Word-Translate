# 🌐 Highlight Word Translate

> **Ultra-fast text translation & full-screen OCR extension for Google Chrome (Manifest V3).**

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension%20MV3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![JavaScript](https://img.shields.io/badge/Language-Vanilla%20JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS3](https://img.shields.io/badge/Style-Catppuccin%20Mocha-89B4FA?logo=css3&logoColor=white)](https://github.com/catppuccin/catppuccin)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**🇻🇳 [Đọc bằng Tiếng Việt](README.vi.md)**

---

## ✨ Key Features

### 1. 🎯 Two text-selection translation modes (pick one):
* **Auto Translate**: Select any text → the moment you release the mouse, a translation popup instantly appears next to your cursor.
* **Shortcut Translate**: Selecting text does **not** auto-pop up (so it won't distract you while reading). The popup only appears when you press your chosen shortcut (e.g. `Alt+T`, `Ctrl+Alt`, `Ctrl+Win`...), right under the selected text.
* **Disable both**: Turn off text-selection translation entirely when you don't need it.

### 2. ⌨️ Fully customizable shortcuts for all 3 features:
* **Independent, assignable shortcuts for 3 features**:
  1. **Text selection translate** *(default: `Alt+T` / `Option+T`)*.
  2. **Screen OCR Overlay** *(default: `Ctrl+Shift+X` / `Cmd+Shift+X`)*.
  3. **Screenshot OCR Full Tab** *(default: `Alt+Shift+S` / `Option+Shift+S`)*.
* **Modifier-only shortcuts supported (no letter key needed)**: `Ctrl+Alt`, `Ctrl+Win`, `Alt+Shift`, `Ctrl+Shift`, `Control+Option`...
* **🛡️ Smart conflict detection (Anti-Conflict)**: Automatically detects if you assign the same shortcut to two different features → instantly shows a red warning and reverts to the safe default.
* **Automatic macOS detection**: Automatically switches the UI and key labels between **Windows** (`Ctrl`, `Alt`, `Win`) and **macOS / MacBook** (`Control ⌃`, `Option ⌥`, `Cmd ⌘`, `Shift ⇧`).
* **1-click quick presets**: 4 popular shortcut presets available in the Popup for instant assignment.

### 3. 📸 Two screen-capture OCR & translation tools:
* **Screen OCR Overlay**: Drag-select any region directly on the web page you're viewing → instantly recognizes text (OCR) and translates it.
* **Screenshot OCR Full Tab**: Opens a high-resolution full-tab screenshot with a custom crop box and sharpening filters for the most accurate recognition.
* **⚡ 1-click activation from the Popup**: Trigger OCR directly with the **"⚡ Activate now"** or **"⚡ Capture now"** buttons in the Popup — no need to remember the shortcut.
* **Retina Display optimized**: Automatically detects the physical pixel ratio (2x/3x DPR) on MacBook Air/Pro to crop and recognize text with pixel-perfect sharpness.

### 4. 🤖 AI Text Summarization (BYOK — Bring Your Own Key):
* Select a long passage and press the **Summarize** shortcut *(default: `Alt+R` / `Option+R`)* → a popup shows a concise summary written in your chosen "target language", with a badge showing detected source language → output language.
* **5 AI providers supported**: Google Gemini, OpenAI (GPT), DeepSeek, Groq, Anthropic Claude — pick the one you use via the combobox on the Options page.
* **Settings button (⚙️)** in the top-right of the Popup → opens a dedicated Options page with step-by-step instructions for getting an API key for your chosen provider.
* **Configurable model**: The Options page can load the list of models available to your API key and lets you pick one; you can also type a custom model ID. Choose **"Mặc định"** to use the built-in default. Current defaults: Gemini 3.8 Flash, GPT-6 Luna, DeepSeek Flash, Groq GPT-OSS 120B and Claude Haiku 5.5 — you can override them at any time if a provider releases or retires a model.
* **BYOK required**: Since calling an AI API costs money, the extension ships with no shared default key — you enter your own API key, stored locally on your machine (`chrome.storage.local`), never sent through any intermediary server.

### 5. 📚 Smart Dictionary & Detailed Word Lookup:
* **Single-word lookup**: Automatically shows standard phonetics (Pinyin/Phonetic), part of speech (*Noun, Verb, Adjective...*), and a full list of detailed meanings.
* **Pronunciation (🔊)**: A speaker button in the popup header — and next to the phonetic line when available — reads only the selected source text (not the translation) using the Web Speech API / OS voices.
* **Sentence/paragraph translation**: Smart context recognition, fluent translation across **15+ popular languages** (Vietnamese, English, Chinese, Japanese, Korean, French, German...).

### 6. 🔑 Custom OCR API Key (Security & Quota Protection):
* The extension ships with a **default OCR.space API key** so OCR works right out of the box after installation.
* You can still enter your **own OCR.space API key** in the Popup to replace the default one.
* OCR quota depends on OCR.space's current policy; using your own key means the quota is tracked against that key instead.

### 7. 🎨 Premium UI experience (Catppuccin Mocha Dark Theme):
* The translation popup is **freely draggable** anywhere on the page.
* **1-click copy** button for the translated result.
* **2-tier ultra-fast cache (L1 page memory + L2 service worker cache)**: Near-instant results (< 5ms) for words you've already looked up.

---

## ⌨️ Default Shortcut Table

| Feature | Windows / Linux | macOS / MacBook | 1-Click Trigger | Description |
| :--- | :---: | :---: | :---: | :--- |
| **Selected text translate** *(Shortcut mode only)* | `Alt + T` *(or `Ctrl + Alt`)* | `Option ⌥ + T` *(or `Control ⌃ + Option ⌥`)* | — | Select text then press the shortcut to show the translation popup |
| **AI Summarize** *(BYOK, always active)* | `Alt + R` | `Option ⌥ + R` | — | Select a passage then press the shortcut for an AI summary |
| **Screen OCR Overlay** | `Ctrl + Shift + X` | `Cmd ⌘ + Shift ⇧ + X` | **"⚡ Activate now"** button | Turns on the drag-select overlay to scan text on images/video |
| **Screenshot OCR Full Tab** | `Alt + Shift + S` | `Option ⌥ + Shift ⇧ + S` | **"⚡ Capture now"** button | Opens a full-tab screenshot tab to crop & translate |
| **Close popup / Cancel OCR** | `Escape` | `Escape` | **"✕"** button | Quickly dismiss the popup or exit OCR mode |

---

## 🚀 Installation Guide

1. **Clone the source code**:
   ```bash
   git clone https://github.com/tientho201/Extention-Highlight-Word-Translate.git
   ```
   *(or download the ZIP file and extract it into a folder)*.

2. **Install into Google Chrome**:
   * Open Google Chrome and navigate to: `chrome://extensions/`
   * Turn on **Developer mode** in the top-right corner.
   * Click **Load unpacked** in the top-left corner.
   * Select the `Highlight-Word-Translate` folder you just downloaded.

3. **Pin and use it**:
   * Click the puzzle-piece icon 🧩 on Chrome's toolbar → pin **Highlight Word Translate** so you can open its settings menu anytime!

4. **If you're on a MacBook and OCR can't capture the screen**:
   * Open **System Settings → Privacy & Security → Screen & System Audio Recording**.
   * Grant permission to **Google Chrome**, then fully quit and reopen Chrome.
   * You can check or reassign the global shortcut at `chrome://extensions/shortcuts`.

---

## 🔑 Getting a Free OCR API Key (Optional)

To keep the screen-capture OCR feature stable and avoid hitting rate limits:
1. Visit OCR.space's free registration page: [https://ocr.space/ocrapi/freekey](https://ocr.space/ocrapi/freekey)
2. Enter your email and name → click **Register Free API Key**.
3. Check your email for the API key (format `K8xxxxxxxxxxxxx`).
4. Open the extension's Popup → paste the key into the **OCR API Key** field if you want to use your own. Leave it blank to keep using the default key.

---

## 📂 Project Structure

```
Highlight-Word-Translate/
├── manifest.json        # Manifest V3 configuration file
├── background.js        # Service worker: Google GTX API router, L2 cache, OCR dispatcher
├── content.js            # Content script: popup tooltip, mouse-selection & shortcut handling
├── content.css           # Scoped CSS for the popup tooltip and in-page OCR overlay
├── crop.html              # Full-screen screenshot capture & crop UI
├── crop.js                # 2D canvas cropping, pixel-ratio scaling, OCR filter & translation result
├── popup.html            # Settings menu UI (toggles, 3 shortcut recorders, OCR key)
├── popup.css              # Popup styling (Catppuccin theme, kbd badges, error shakes)
├── popup.js                # Manages 4 shortcuts, conflict detection, and settings persistence
├── options.html           # AI Summarize settings page (provider picker, API key instructions)
├── options.css             # Options page styling (Catppuccin theme, full-tab layout)
├── options.js               # Provider selection logic, reads/writes per-provider API keys (BYOK) and model overrides
├── icons/                    # App icon set (16x16, 48x48, 128x128)
└── README.md               # This document
```

---

## 🔒 Permissions & Privacy

This extension strictly follows Chrome Manifest V3 security standards:
* `storage`: Stores your settings (target language, translation mode, custom shortcuts) locally on your device.
* `activeTab` & `tabs`: Allows capturing a screenshot of the current tab when you actively trigger an OCR feature.
* `clipboardWrite`: Powers the 1-click copy feature for translation results.
* `host_permissions` (`<all_urls>`): Required for `captureVisibleTab` to work on any website when the shortcut is pressed.
* **No private server to log your history**: The extension does not run its own server and does not track your browsing history. However, the text you select is sent to Google Translate for translation; the selected image region is sent to OCR.space when using OCR; and when using the **AI Summarize** feature, the selected text is sent directly to the servers of the AI provider (Gemini/OpenAI/DeepSeek/Groq/Claude) you chose and configured your own API key for. The extension may use a default OCR API key or your own; the API key for AI Summarize **must always be configured by you (BYOK)** — there is no shared default key for that feature. Please review the privacy policy and terms of the relevant services before using them.

---

## 📄 License

This project is distributed under the **MIT License**. Feel free to use, modify, and build on it.

---

## ⭐ Support this project

If this extension saves you time, please consider giving it a star on GitHub — it helps other people discover the project and motivates further development!

**👉 [Star this repo on GitHub](https://github.com/tientho201/Extention-Highlight-Word-Translate)**
