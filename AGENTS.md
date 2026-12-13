# MJ Home Dashboard Guidelines

All changes in this repository must follow these standards:

## Core mandates

1. **Sentence case everywhere**: All UI labels, card names, documentation, headings, and comments must use Sentence case (proper nouns and brand names follow standard capitalization).
2. **No emojis**: Never use emojis anywhere in source files, comments, commit messages, or documentation. Use Material Design Icons (`mdi:`) for UI icons.
3. **100% generic (zero personal entity IDs)**: Never hardcode personal entity IDs, device names, floor names, or area IDs anywhere under `src/`. All discovery must be driven by Home Assistant registries, device classes, platforms, and optional user configuration.
4. **Zero third-party HACS dependencies**: All UI elements must rely strictly on Home Assistant native components or first-party `src/cards/mj-*-card.js` modules.
5. **Bilingual parity**: Every user-facing string must provide both English (`en`) and Danish (`da`) translations.
6. **Full English variable names**: Avoid cryptic abbreviations in JavaScript identifiers.

## Build and release workflow

- Validate before committing:
  ```bash
  python3 scripts/validate.py
  ```
- Keep `src/strategy/config/defaults.js` (`STRATEGY_VERSION`) and `package.json` (`version`) aligned with the release tag.
- **Beta release** (for HACS beta testers):
  ```bash
  git tag v1.0.0-beta.1 && git push origin main --tags
  ```
- **Stable release** (rolls out to all HACS users):
  ```bash
  git tag v1.0.0 && git push origin main --tags
  ```
- GitHub Actions automatically bundles `dist/mj-ha-dashboard.js` with `esbuild` and publishes the GitHub Release asset for HACS.
