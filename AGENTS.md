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
- **Shared-first rule**: Always import existing shared primitives from `src/cards/shared/ui_helpers.js`, `src/cards/shared/music_playback.js`, and `src/strategy/helpers/` instead of copy-pasting helpers (such as HTML escaping, language resolution, haptic dispatch, axis-locked sliders, duration/floor-icon formatting, device-chain traversal, or media speaker discovery).
- **Modularity & soft file-size guideline**: When a card or strategy module grows past roughly 1,500–2,000 lines, prefer extracting pure data helpers, discovery routines, or sub-renderers into cohesive sibling modules under `src/cards/shared/` or `src/strategy/helpers/` instead of expanding a monolith.
- **Zero scroll/layout jumps**: Interactive controls (filters, tabs, hour selectors, expandable rows) must update DOM in-place or keep persistent toolbars so scroll positions never jump or reset.

---

## 2. Variable naming & i18n standards

- **Full English identifiers**: Use clear, descriptive English words (`camelCase` in JS, `snake_case` in YAML options and translation keys). Cryptic abbreviations (`cnt`, `tgt`, `cfg`, `el`, `btn`, `val`, `arr`, `obj`) are forbidden in new/refactored code.
- **Boolean flags**: Prefix with `is`, `has`, or `should` (e.g. `isAboveHorizon`, `hasBackupError`).
- **Complete EN + DA parity**: Every user-facing string MUST provide both English (`en`) and Danish (`da`) translations, resolving `options.language` -> `hass.locale.language || hass.language` -> `"en"`.

---

## 3. Build, validation & HACS release workflow

- **Local validation, unit tests & bundle check (mandatory before every commit)**:
  - Node.js 22 and `esbuild` are installed locally (`$HOME/.local/bin` + `node_modules/.bin`).
  ```bash
  export PATH="$HOME/.local/bin:$PATH"
  npm run check
  ```
  - This runs `python3 scripts/validate.py` (including GitHub documentation compliance for `README.md` header/badges/HACS button/sections/Sentence case and `LICENSE` per the workspace `.agents/rules/github-documentation.md` standard), `npm test` (zero-dependency Node.js `node:test` suites under `tests/*.test.js` + Python `unittest` suites under `tests/test_*.py`), builds `dist/mj-ha-dashboard.js` via `esbuild`, and verifies syntax with `node --check dist/mj-ha-dashboard.js`.
  - **Regression test discipline**: Whenever modifying pure helper logic (`src/strategy/helpers/`, `src/cards/shared/`), adding a custom card, or fixing a non-trivial bug, add or update a corresponding unit test in `tests/`.
- **Single-file HACS / Marketplace bundle**:
  - Source modules live cleanly in `src/cards/` and `src/strategy/` (no `?v=` query suffixes on ES imports).
  - Always keep `src/strategy/config/defaults.js` (`STRATEGY_VERSION`), `package.json` (`version`), and `dist/mj-ha-dashboard.js` aligned with the release tag.
  - GitHub Actions builds and verifies `dist/mj-ha-dashboard.js` via `esbuild` and publishes the GitHub release asset automatically on every `v*` tag (pre-release for any `*-*` tag such as `-beta01` or `-rc01`, stable release otherwise).
  - **HACS-safe pre-release numbering**: Pre-releases use 2-digit alphanumeric suffixes (`-beta01`..`-beta99`) managed automatically by `scripts/release.py` so every pre-release sorts strictly newest in both SemVer (`AwesomeVersion`) and GitHub's REST `/releases` API. Use `-betaNN` as the single default pre-release track (only use `-rcNN` when the user explicitly requests a release candidate).
- **Semantic versioning policy (SemVer `MAJOR.MINOR.PATCH`)**:
  - The agent MUST evaluate the scope of changes since the last stable release and select the appropriate SemVer bump automatically:
    - **`PATCH` (`X.Y.Z`)**: Bug fixes, minor UI/layout polish, copy/translation adjustments, and performance improvements with no new features or YAML options.
    - **`MINOR` (`X.Y.0`)**: New user-facing features, new cards or popups, new integrations, new optional YAML options, or significant UX additions that remain 100% backwards-compatible.
    - **`MAJOR` (`X.0.0`)**: Breaking changes requiring manual user YAML updates or fundamental behavior/architecture shifts. Always obtain explicit user approval before starting or tagging a `MAJOR` bump.
  - **Starting and escalating a beta cycle**:
    - For the first beta after a stable release, run `python3 scripts/release.py patch --beta`, `minor --beta`, or `major --beta` based on the criteria above.
    - For subsequent betas in the same cycle, run `python3 scripts/release.py beta` (`-beta02`, `-beta03`, ...).
    - If a cycle began as a `PATCH` beta (e.g. `1.0.1-beta01`) and later adds a genuinely new feature, escalate cleanly to `minor --beta` (e.g. `1.1.0-beta01`), which sorts strictly newer in both SemVer and HACS.
  - **Graduating to stable**: On explicit user request, review all accumulated changes since the previous stable tag to confirm the final target (`stable` to graduate the active beta base, or `minor`/`major` if escalation is needed), write one cohesive summary entry in `CHANGELOG.md`, and publish via `scripts/release.py`.
- **Changelog & HACS release notes standard (mandatory for every beta & stable release)**:
  - Maintain `CHANGELOG.md` in the repository root as the single source of truth; `.github/workflows/release.yml` automatically extracts the matching version section via `scripts/extract_release_notes.py` and publishes it as the GitHub / HACS release notes (including a compare link to the previous tag).
  - `scripts/release.py` enforces that `## [vX.Y.Z...] - YYYY-MM-DD` exists at the top of `CHANGELOG.md` before tagging or pushing.
  - **Language & tone**: Always write `CHANGELOG.md` in clear, user-facing **English**, using **Sentence case** and **zero emojis**.
  - **Section structure** (include only subsections that apply; never include empty headings):
    - `### Added` — new cards, features, or integrations
    - `### Improved` — layout, responsiveness, UX, visual polish, or workflow improvements
    - `### Fixed` — bug fixes
    - `### Breaking changes` — only when user YAML or behavior changes require manual action
  - **Bullet format**: Start every bullet with a bold component or view prefix followed by what changed for the user (avoid internal variable names), e.g.:
    - `- **Mini player:** Fixed the volume slider collapsing on touch screens and prioritized active passthrough soundbar volume for TVs.`
  - **Stable releases**: Summarize all notable changes accumulated across preceding beta releases into one clean, cohesive entry for stable HACS users.
- **Streamlined release script (standard workflow)**:
  - Always add the new version section to `CHANGELOG.md` first (preview the next version/tag with `python3 scripts/release.py beta --dry-run` if unsure), then run `scripts/release.py`.
  - Use `scripts/release.py` for all beta and stable releases. It verifies the `CHANGELOG.md` entry, automatically bumps both `package.json` and `src/strategy/config/defaults.js`, runs `npm run check` (including rebuilding `dist/mj-ha-dashboard.js`), commits, creates the annotated `v*` tag, and pushes `main` + tag so HACS picks up the update and formatted release notes immediately.
  - **Default testing cadence for code changes**: After completing any user-requested code change under `src/` (unless the user explicitly asks to hold off), automatically publish a new beta pre-release so the user can update and test immediately in Home Assistant via HACS ("Show beta versions").
  - **Docs/rules-only changes**: For documentation or rule updates that do not change runtime code (e.g. `AGENTS.md`, `README.md`), commit and push directly to `main` without creating a release tag.
  - **Beta pre-release** (tested via HACS "Show beta versions"):
    ```bash
    python3 scripts/release.py beta -m "Short Sentence case summary"
    ```
  - **Stable release** (only on explicit user request; rolls out to all HACS / Marketplace users):
    ```bash
    python3 scripts/release.py stable -m "Short Sentence case summary"
    ```
  - Pass `--dry-run` to preview the next version and tag without modifying files, or `--no-push` to commit and tag locally only.

---

## 4. Domain rule modules

1. **[dashboard-strategies.md](.agents/rules/dashboard-strategies.md)**: Complete technical specification for native-first Lovelace strategies (`ll-strategy-*`), Home Assistant registry & `parent_device_id` discovery, build-time vs. runtime separation, first-party custom card standards (`getConfigForm`, `localStorage`, i18n, Shadow DOM, accessibility), and HACS/Marketplace packaging.
