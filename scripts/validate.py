#!/usr/bin/env python3
"""Static validation suite for MJ Home Dashboard (zero Node dependencies required)."""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"

EMOJI_RE = re.compile(
    "[\U0001F300-\U0001F6FF\U0001F900-\U0001FAFF\u2600-\u27BF\u2B50\u2B55\uFE0F]",
    flags=re.UNICODE,
)
HACS_DEP_RE = re.compile(
    r"(?<![a-z0-9-])(bubble-card|navbar-card|mushroom|card-mod|browser_mod|mass-player-card)(?![a-z0-9-])",
    re.IGNORECASE,
)
QUERY_IMPORT_RE = re.compile(r"\.js\?v=\d+")
IMPORT_RE = re.compile(r'import\s+(?:[\s\S]*?\s+from\s+)?["\'](\.[^"\']+)["\']')
STRATEGY_VERSION_RE = re.compile(r'STRATEGY_VERSION\s*=\s*["\']([^"\']+)["\']')
TRANSLATION_KEY_RE = re.compile(r'^\s*(?:"([^"]+)"|([a-zA-Z0-9_.-]+))\s*:', re.MULTILINE)
TRANSLATION_BLOCK_RE = re.compile(
    r"(?:export\s+)?const\s+([A-Z0-9_]*(?:TRANSLATIONS|STRINGS|LABELS))\s*=\s*\{\s*(en|da):\s*\{([\s\S]*?)\n\s*\},\s*(en|da):\s*\{([\s\S]*?)\n\s*\},?\s*\};"
)
UPPERCASE_CSS_RE = re.compile(r"text-transform\s*:\s*uppercase", re.IGNORECASE)
DARK_ONLY_FALLBACK_RE = re.compile(
    r"var\(\s*--(?:primary-background-color\s*,\s*#(?:0|1|2)|primary-text-color\s*,\s*#fff)",
    re.IGNORECASE,
)
GITHUB_OWNER_REPO = "mathias-jakobsen/mj-ha-dashboard"
REQUIRED_README_SECTIONS = [
    "Features",
    "Installation",
    "Quick start",
    "Customizing in the UI",
    "Configuration",
    "Included custom cards",
    "Troubleshooting",
    "Removal",
    "Development and releases",
    "License",
]
HEADING_PROPER_NOUNS = {
    "Home", "Assistant", "HACS", "GitHub", "ESPHome", "YAML", "UI", "CI", "MIT",
    "LED", "LEDs", "RGB", "UV", "API", "URL", "EV", "TV", "TVs", "CC", "MJ",
    "Bento", "Compact", "Danish", "English", "Dynamic", "Weather", "Music",
}


def check_readme_documentation(readme_text: str) -> list[str]:
    """Validate README.md and LICENSE against the workspace GitHub documentation standard."""
    doc_errors = []
    license_path = ROOT / "LICENSE"
    if not license_path.is_file() or "MIT License" not in license_path.read_text(encoding="utf-8"):
        doc_errors.append("Missing or non-MIT LICENSE file in repository root")

    owner, repo_name = GITHUB_OWNER_REPO.split("/", 1)
    required_snippets = [
        (f"img.shields.io/github/v/release/{GITHUB_OWNER_REPO}", "latest release badge"),
        (f"github.com/{GITHUB_OWNER_REPO}/actions/workflows/ci.yml/badge.svg", "CI validation badge"),
        (f"img.shields.io/github/license/{GITHUB_OWNER_REPO}", "license badge"),
        (
            f"my.home-assistant.io/redirect/hacs_repository/?owner={owner}&repository={repo_name}&category=plugin",
            "Open in HACS button",
        ),
    ]
    for snippet, label in required_snippets:
        if snippet not in readme_text:
            doc_errors.append(f"README.md is missing required {label} ({snippet})")

    in_code_block = False
    h2_headings = []
    for line in readme_text.splitlines():
        if line.strip().startswith("```"):
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue
        heading = None
        if line.startswith("## "):
            heading = line[3:].strip()
            h2_headings.append(heading)
        elif line.startswith("### "):
            heading = line[4:].strip()
        if heading:
            cleaned = re.sub(r"`[^`]+`", "", heading)
            cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned).strip()
            for segment in re.split(r"\s+-\s+|:\s+|\s+/\s+", cleaned):
                words = re.findall(r"[A-Za-z][A-Za-z0-9-]*", segment)
                for word in words[1:]:
                    if word[0].isupper() and not word.isupper() and word not in HEADING_PROPER_NOUNS:
                        doc_errors.append(
                            f"README.md heading '{heading}' appears to use Title Case "
                            f"(unexpected capitalized word '{word}'); use Sentence case"
                        )

    last_idx = -1
    for required in REQUIRED_README_SECTIONS:
        if required not in h2_headings:
            doc_errors.append(f"README.md is missing required section '## {required}'")
            continue
        idx = h2_headings.index(required)
        if idx < last_idx:
            doc_errors.append(f"README.md section '## {required}' is out of canonical order")
        last_idx = idx

    return doc_errors


def check_en_da_parity(src: str):
    """Verifies matching en/da keys inside any *_TRANSLATIONS or *_STRINGS block in any order."""
    issues = []
    for match in TRANSLATION_BLOCK_RE.finditer(src):
        block_name, lang_a, body_a, lang_b, body_b = match.groups()
        if lang_a == lang_b:
            issues.append(f"{block_name}: duplicate '{lang_a}' block")
            continue
        keys_a = {m.group(1) or m.group(2) for m in TRANSLATION_KEY_RE.finditer(body_a)}
        keys_b = {m.group(1) or m.group(2) for m in TRANSLATION_KEY_RE.finditer(body_b)}
        en_keys = keys_a if lang_a == "en" else keys_b
        da_keys = keys_b if lang_a == "en" else keys_a
        missing_da = sorted(en_keys - da_keys)
        missing_en = sorted(da_keys - en_keys)
        if missing_da or missing_en:
            parts = []
            if missing_da:
                parts.append(f"missing in da: {', '.join(missing_da[:5])}")
            if missing_en:
                parts.append(f"missing in en: {', '.join(missing_en[:5])}")
            issues.append(f"{block_name}: {'; '.join(parts)}")
    return "; ".join(issues) if issues else None


def check_js_balance(src: str):
    stack = []
    i = 0
    n = len(src)
    pairs = {"(": ")", "[": "]", "{": "}"}
    closing = {")": "(", "]": "[", "}": "{"}
    mode = "code"
    tpl_brace_depth = []

    while i < n:
        ch = src[i]
        nxt = src[i + 1] if i + 1 < n else ""
        if mode == "code":
            if ch == "/" and nxt == "/":
                mode = "line_comment"
                i += 2
                continue
            if ch == "/" and nxt == "*":
                mode = "block_comment"
                i += 2
                continue
            if ch == "'":
                mode = "sq"
                i += 1
                continue
            if ch == '"':
                mode = "dq"
                i += 1
                continue
            if ch == "`":
                mode = "tpl"
                i += 1
                continue
            if ch == "/":
                prev = src[:i].rstrip()
                prev_ch = prev[-1] if prev else ""
                prev_word_match = re.search(r"([a-zA-Z_$][\w$]*)$", prev)
                prev_word = prev_word_match.group(1) if prev_word_match else ""
                if (
                    not prev_ch
                    or prev_ch in "(=,:[!&|?{};\n+-*~^%<>"
                    or prev_word in ("return", "case", "throw", "typeof", "void", "delete", "in", "of")
                ):
                    j = i + 1
                    in_class = False
                    found = False
                    while j < n:
                        rc = src[j]
                        if rc == "\\":
                            j += 2
                            continue
                        if rc == "[":
                            in_class = True
                        elif rc == "]":
                            in_class = False
                        elif rc == "/" and not in_class:
                            found = True
                            j += 1
                            break
                        elif rc == "\n":
                            break
                        j += 1
                    if found:
                        i = j
                        continue
            if ch in pairs:
                stack.append((ch, i))
            elif ch in closing:
                if ch == "}" and tpl_brace_depth and len(stack) == tpl_brace_depth[-1]:
                    tpl_brace_depth.pop()
                    mode = "tpl"
                    i += 1
                    continue
                if not stack or stack[-1][0] != closing[ch]:
                    return f"Unmatched '{ch}' at line {src.count(chr(10), 0, i) + 1}"
                stack.pop()
        elif mode == "line_comment":
            if ch == "\n":
                mode = "code"
        elif mode == "block_comment":
            if ch == "*" and nxt == "/":
                mode = "code"
                i += 2
                continue
        elif mode == "sq":
            if ch == "\\":
                i += 2
                continue
            if ch == "'":
                mode = "code"
        elif mode == "dq":
            if ch == "\\":
                i += 2
                continue
            if ch == '"':
                mode = "code"
        elif mode == "tpl":
            if ch == "\\":
                i += 2
                continue
            if ch == "`":
                mode = "code"
            elif ch == "$" and nxt == "{":
                tpl_brace_depth.append(len(stack))
                mode = "code"
                i += 2
                continue
        i += 1

    if mode != "code":
        return f"Unclosed {mode}"
    if stack:
        ch, pos = stack[-1]
        return f"Unclosed '{ch}' from line {src.count(chr(10), 0, pos) + 1}"
    return None


def main() -> int:
    errors = []

    # 1. Validate manifests
    hacs_json = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
    if not hacs_json.get("name") or hacs_json.get("filename") != "mj-ha-dashboard.js":
        errors.append("hacs.json must define 'name' and filename 'mj-ha-dashboard.js'")
    pkg_json = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    if not pkg_json.get("version"):
        errors.append("package.json missing version")
    defaults_js = (SRC_DIR / "strategy" / "config" / "defaults.js").read_text(encoding="utf-8")
    version_match = STRATEGY_VERSION_RE.search(defaults_js)
    if not version_match or version_match.group(1) != pkg_json.get("version"):
        errors.append(
            f"STRATEGY_VERSION ({version_match.group(1) if version_match else 'missing'}) "
            f"does not match package.json version ({pkg_json.get('version')})"
        )

    # 2. Validate JS modules
    js_files = sorted(SRC_DIR.rglob("*.js"))
    if not js_files:
        errors.append("No JS files found under src/")

    for js_file in js_files:
        rel = js_file.relative_to(ROOT)
        text = js_file.read_text(encoding="utf-8")
        balance_err = check_js_balance(text)
        if balance_err:
            errors.append(f"{rel}: JS balance error: {balance_err}")
        if EMOJI_RE.search(text):
            errors.append(f"{rel}: Emoji character detected")
        if HACS_DEP_RE.search(text):
            errors.append(f"{rel}: Third-party HACS reference detected: {HACS_DEP_RE.findall(text)}")
        if QUERY_IMPORT_RE.search(text):
            errors.append(f"{rel}: Legacy ?v= query string found in source")
        if str(rel).startswith("src/cards/"):
            if UPPERCASE_CSS_RE.search(text):
                errors.append(f"{rel}: Prohibited 'text-transform: uppercase' detected (use Sentence case)")
            if DARK_ONLY_FALLBACK_RE.search(text):
                errors.append(f"{rel}: Dark-only CSS fallback color detected")
        parity_err = check_en_da_parity(text)
        if parity_err:
            errors.append(f"{rel}: Translation parity error: {parity_err}")
        for match in IMPORT_RE.finditer(text):
            target = (js_file.parent / match.group(1)).resolve()
            if not target.exists():
                errors.append(f"{rel}: Broken relative import '{match.group(1)}'")

    # 3. Validate main.js size & card registration + README parity
    main_js_path = SRC_DIR / "strategy" / "main.js"
    main_js = main_js_path.read_text(encoding="utf-8")
    main_line_count = len(main_js.splitlines())
    if main_line_count >= 100:
        errors.append(f"src/strategy/main.js must stay under 100 lines (currently {main_line_count})")

    readme_text = (ROOT / "README.md").read_text(encoding="utf-8")
    errors.extend(check_readme_documentation(readme_text))
    card_files = sorted((SRC_DIR / "cards").glob("mj-*-card.js"))
    for card_file in card_files:
        if card_file.name not in main_js:
            errors.append(f"src/strategy/main.js does not import {card_file.name}")
        tag_name = card_file.stem
        if f"custom:{tag_name}" not in readme_text:
            errors.append(f"README.md does not document custom:{tag_name}")

    # 4. Emoji guard on documentation, manifests, and tests
    extra_text_files = [
        ROOT / "README.md",
        ROOT / "CHANGELOG.md",
        ROOT / "hacs.json",
        ROOT / "package.json",
        *sorted((ROOT / "tests").glob("*.js")),
        *sorted((ROOT / "tests").glob("*.py")),
    ]
    for doc_file in extra_text_files:
        if doc_file.exists() and EMOJI_RE.search(doc_file.read_text(encoding="utf-8")):
            errors.append(f"{doc_file.relative_to(ROOT)}: Emoji character detected")

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1

    print(f"Validated {len(js_files)} JS modules, README ({len(card_files)} cards), hacs.json, and package.json: ALL CHECKS PASSED")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
