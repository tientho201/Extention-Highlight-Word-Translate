# Changelog

All notable changes to Highlight Word Translate are documented in this file.

## [1.4.0] - 2026-12-21

### Added
- **Source-pronunciation speaker buttons**: a speaker button in the translation tooltip header and another next to the phonetic line when one is available. They read only the selected source text (or OCR-recognized text), never the translation, using the Web Speech API (`speechSynthesis`) with voices available on the OS.
  - Maps the detected source language to a BCP-47 speech tag and picks a matching voice.
  - Clicking while speaking stops playback; closing the tooltip, pressing `Esc`, or starting a new request also stops it.
  - Long text is split into short sentence chunks to avoid Chrome cutting off playback.
- **Per-provider model configuration** in the Options page, stored in `chrome.storage.local` under `summarizeModels` (empty value = use the provider default).
- **Model picker** in the Options page: loads the models available to the configured API key from each provider's model-list endpoint (Gemini, OpenAI, DeepSeek, Groq, Claude), with a refresh button and a manual custom-model input as fallback.
- The AI summary tooltip now shows which provider and model produced the summary.
- `CHANGELOG.md`.

### Changed
- Updated default AI models to currently available model IDs:
  - Google Gemini: `gemini-2.5-flash` → `gemini-3.8-flash`
  - OpenAI: `gpt-4o-mini` → `gpt-6-luna`
  - DeepSeek: `deepseek-chat` → `deepseek-flash`
  - Groq: `llama-3.3-70b-versatile` → `openai/gpt-oss-120b`
  - Anthropic Claude: `claude-3-5-haiku-latest` → `claude-haiku-5-5`
- Summarization requests adapted to the new models:
  - DeepSeek: thinking mode is disabled for faster, cheaper summaries.
  - OpenAI and Gemini: `temperature` is no longer sent.
  - Gemini: thought parts are ignored when reading the response.
  - Claude: only text content blocks are joined.
- Per-page cached summaries are cleared when the AI provider or model changes.
- Manifest version bumped to `1.4.0`; English and Vietnamese READMEs updated.

### Notes
- AI summarization still requires the user's own API key (BYOK) for every provider.
- Loading the model list requires network access to the provider's `/models` endpoint. If it fails (missing/invalid key, offline, etc.), the custom model input remains usable.
