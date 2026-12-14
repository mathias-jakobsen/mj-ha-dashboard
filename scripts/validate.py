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
TRANSLATION_KEY_RE = re.compile(r'^\s*"([^"]+)":', re.MULTILINE)


def check_en_da_parity(src: str):
    """Verifies matching en/da keys inside any const TRANSLATIONS = { en: {...}, da: {...} } block."""
    match = re.search(
        r"(?:export\s+)?const\s+TRANSLATIONS\s*=\s*\{\s*en:\s*\{([\s\S]*?)\n\s*\},\s*da:\s*\{([\s\S]*?)\n\s*\},?\s*\};",
        src,
    )
    if not match:
        return None
    en_keys = set(TRANSLATION_KEY_RE.findall(match.group(1)))
    da_keys = set(TRANSLATION_KEY_RE.findall(match.group(2)))
    missing_da = sorted(en_keys - da_keys)
    missing_en = sorted(da_keys - en_keys)
    if missing_da or missing_en:
        parts = []
        if missing_da:
            parts.append(f"missing in da: {', '.join(missing_da[:5])}")
        if missing_en:
            parts.append(f"missing in en: {', '.join(missing_en[:5])}")
        return "; ".join(parts)
    return None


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
        parity_err = check_en_da_parity(text)
        if parity_err:
            errors.append(f"{rel}: Translation parity error: {parity_err}")
        for match in IMPORT_RE.finditer(text):
            target = (js_file.parent / match.group(1)).resolve()
            if not target.exists():
                errors.append(f"{rel}: Broken relative import '{match.group(1)}'")

    # 3. Ensure every card in src/cards is imported in src/strategy/main.js
    main_js = (SRC_DIR / "strategy" / "main.js").read_text(encoding="utf-8")
    for card_file in sorted((SRC_DIR / "cards").glob("*.js")):
        if card_file.name not in main_js:
            errors.append(f"src/strategy/main.js does not import {card_file.name}")

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1

    print(f"Validated {len(js_files)} JS modules, hacs.json, and package.json: ALL CHECKS PASSED")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
