# MJ Home Dashboard Guidelines (Master Rulebook)

All AI interactions, JavaScript modules, custom cards, workflows, and documentation in this repository MUST strictly adhere to this Master Rulebook and its detailed engineering rules in [.agents/rules/dashboard-strategies.md](.agents/rules/dashboard-strategies.md).

---

## 1. Core mandates (Mandatory across all files)

### 1.1 Casing: Sentence case everywhere
- All documentation, README text, UI labels, card picker names, section titles, headings, option labels, and comments MUST use **Sentence case**.
- **Segmented / Hyphenated titles**: For titles containing hyphenated separators (`" - "`), each segment begins with a capital letter.
- **Exceptions**: Proper nouns, brand names (`Home Assistant`, `HACS`, `Music Assistant`, `Tesla`, `Renault`, `GitHub`), and standard units follow standard capitalization.

### 1.2 Strict prohibition of emojis (NO EMOJIS)
- Do NOT use emojis anywhere in JavaScript, JSON, Markdown, commit messages, release notes, or comments. Use Material Design Icons (`mdi:`) for all UI icons.

### 1.3 100% generic & shareable (Zero personal data)
- NEVER hardcode personal entity IDs, device names, room names, floor names (e.g. `"Outside"`), or installation-specific IDs anywhere under `src/`.
- All discovery MUST be driven generically by Home Assistant registries (`hass.floors`, `hass.areas`, `hass.devices` including `parent_device_id` chains, `hass.entities`), `device_class`, `supported_features`, platforms, and optional user `options:`.

### 1.4 Zero third-party HACS dependencies
- All UI components MUST rely strictly on Home Assistant native cards/dialogs or first-party custom cards under `src/cards/mj-*-card.js`. Never add runtime dependencies on third-party HACS cards.

### 1.5 Mandatory approval before mutating audits or architectural shifts
- During reviews, audits, or design discussions, present findings and proposed changes first and execute edits only after explicit user approval.

### 1.6 Architectural soundness & anti-patch mandate
- **Zero symptom treatment**: Never apply defensive fallback patches to paper over architectural flaws, CSS cascade conflicts, or timing bugs. Diagnose and fix the root cause cleanly.
- **Semantic purity**: Every variable, condition, and helper must have one clear, unambiguous responsibility.
- **Zero scroll/layout jumps**: Interactive controls (filters, tabs, hour selectors, expandable rows) must update DOM in-place or keep persistent toolbars so scroll positions never jump or reset.

---

## 2. Variable naming & i18n standards

- **Full English identifiers**: Use clear, descriptive English words (`camelCase` in JS, `snake_case` in YAML options and translation keys). Cryptic abbreviations (`cnt`, `tgt`, `cfg`, `el`, `btn`, `val`, `arr`, `obj`) are forbidden in new/refactored code.
- **Boolean flags**: Prefix with `is`, `has`, or `should` (e.g. `isAboveHorizon`, `hasBackupError`).
- **Complete EN + DA parity**: Every user-facing string MUST provide both English (`en`) and Danish (`da`) translations, resolving `options.language` -> `hass.locale.language || hass.language` -> `"en"`.

---

## 3. Build, validation & HACS release workflow

- **Local validation (mandatory before every commit)**:
  ```bash
  python3 scripts/validate.py
  ```
- **Single-file HACS / Marketplace bundle**:
  - Source modules live cleanly in `src/cards/` and `src/strategy/` (no `?v=` query suffixes on ES imports).
  - Keep `src/strategy/config/defaults.js` (`STRATEGY_VERSION`) and `package.json` (`version`) aligned with the release tag.
  - GitHub Actions builds and verifies `dist/mj-ha-dashboard.js` via `esbuild` and publishes the release asset automatically on every `v*` tag.
  - Keep `dist/mj-ha-dashboard.js` up to date on `main` when needed for Home Assistant Marketplace validation on default branch.
- **Beta pre-release** (tested via HACS "Show beta versions"):
  ```bash
  git tag -a vX.Y.Z-beta.N -m "Release vX.Y.Z-beta.N"
  git push origin main vX.Y.Z-beta.N
  ```
- **Stable release** (rolls out to all HACS / Marketplace users):
  ```bash
  git tag -a vX.Y.Z -m "Release vX.Y.Z"
  git push origin main vX.Y.Z
  ```

---

## 4. Domain rule modules

1. **[dashboard-strategies.md](.agents/rules/dashboard-strategies.md)**: Complete technical specification for native-first Lovelace strategies (`ll-strategy-*`), Home Assistant registry & `parent_device_id` discovery, build-time vs. runtime separation, first-party custom card standards (`getConfigForm`, `localStorage`, i18n, Shadow DOM, accessibility), and HACS/Marketplace packaging.
