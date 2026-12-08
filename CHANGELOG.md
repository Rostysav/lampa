# Changelog

## 1.0.0 — 2026-12-08

### Added
- Initial Lampa UA plugin (client-side only, no backend).
- TMDB integration: search, trending/popular movies and TV, details, posters, UA watch providers.
- Ukrainian audio status model with traceable sources.
- Curated catalog for known Ukrainian-original titles.
- Sections: Home, Popular Movies, Popular TV, Search, Ukrainian Audio, Available in Ukraine, Settings.
- Debounced search with stale-request protection.
- TV remote-friendly navigation via Lampa Controller / `.selector`.
- Local TMDB API key storage through Lampa SettingsApi + Storage.
- Automated tests for parsing, language classification, escaping, URL validation, and duplicate init.
- GitHub Pages–ready `dist/lampa-ua.js` distributable.
