#!/usr/bin/env node
/**
 * Production bundler for MJ Home Dashboard (zero extra runtime dependencies).
 * Bundles `src/strategy/main.js` into `dist/mj-ha-dashboard.js` via esbuild while safely
 * minifying static CSS and HTML whitespace/comments inside template-literal quasis.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ENTRY_FILE = path.join(ROOT_DIR, "src", "strategy", "main.js");
const OUT_FILE = path.join(ROOT_DIR, "dist", "mj-ha-dashboard.js");

function minifyCssChunk(cssText) {
  return cssText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\r?\n[ \t]*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/[ \t]*\n[ \t]*/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/:\s+/g, ":")
    .replace(/,\s+/g, ",");
}

function minifyHtmlChunk(htmlText) {
  if (htmlText.includes("<textarea") || htmlText.includes("<pre")) {
    return htmlText
      .replace(/\r?\n[ \t]*/g, "\n")
      .replace(/\n{2,}/g, "\n")
      .replace(/>\n</g, "><");
  }
  return htmlText
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\r?\n[ \t]*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/>\n+</g, "><")
    .replace(/([a-zA-Z0-9"'-])\n([a-zA-Z0-9:_-]+=)/g, "$1 $2")
    .replace(/\n([>/])/g, "$1")
    .replace(/>\n/g, ">")
    .replace(/\n</g, "<");
}

function looksLikeStandaloneCss(quasiText) {
  if (quasiText.includes("<") || !quasiText.includes("{") || !quasiText.includes(":")) {
    return false;
  }
  return /[a-z-]+\s*:\s*[^;\n]+;/.test(quasiText) && /[.#@:a-z][^{}\n]*\{/i.test(quasiText);
}

function minifyTemplateQuasi(quasiText, isPureCssFile, inStyleTag) {
  if (!quasiText.includes("\n")) {
    return { text: quasiText, inStyleTag };
  }

  let nextInStyle = inStyleTag;
  const hasStyleOpen = quasiText.includes("<style");
  const hasStyleClose = quasiText.includes("</style>");

  if ((isPureCssFile && !quasiText.includes("<")) || (!inStyleTag && looksLikeStandaloneCss(quasiText))) {
    return { text: minifyCssChunk(quasiText), inStyleTag: nextInStyle };
  }

  if (hasStyleOpen || hasStyleClose || inStyleTag) {
    // Process segments around <style...> and </style> boundaries carefully.
    let result = "";
    let cursor = 0;
    while (cursor < quasiText.length) {
      if (!nextInStyle) {
        const openIdx = quasiText.indexOf("<style", cursor);
        if (openIdx === -1) {
          result += minifyHtmlChunk(quasiText.slice(cursor));
          break;
        }
        const tagEndIdx = quasiText.indexOf(">", openIdx);
        if (tagEndIdx === -1) {
          result += minifyHtmlChunk(quasiText.slice(cursor));
          break;
        }
        result += minifyHtmlChunk(quasiText.slice(cursor, tagEndIdx + 1));
        nextInStyle = true;
        cursor = tagEndIdx + 1;
      } else {
        const closeIdx = quasiText.indexOf("</style>", cursor);
        if (closeIdx === -1) {
          result += minifyCssChunk(quasiText.slice(cursor));
          break;
        }
        result += minifyCssChunk(quasiText.slice(cursor, closeIdx));
        result += "</style>";
        nextInStyle = false;
        cursor = closeIdx + "</style>".length;
      }
    }
    return { text: result, inStyleTag: nextInStyle };
  }

  // Generic multiline HTML template literal: strip indentation, blank lines, and inter-tag whitespace.
  if (quasiText.includes("<")) {
    return { text: minifyHtmlChunk(quasiText), inStyleTag: nextInStyle };
  }

  return { text: quasiText, inStyleTag: nextInStyle };
}

/**
 * Safely compacts template-literal quasis in a JS source file without altering
 * strings, regex literals, or `${...}` interpolated expressions.
 */
function compactJsTemplates(source, filePath) {
  const baseName = path.basename(filePath);
  const isPureCssFile =
    baseName === "card_styles.js" ||
    baseName.endsWith("_styles.js") ||
    baseName === "bento_widgets.js";

  const out = [];
  const length = source.length;
  let index = 0;
  let mode = "code";
  const braceDepthStack = [];
  const styleStateStack = [];
  let braceDepth = 0;

  while (index < length) {
    const ch = source[index];
    const nextCh = index + 1 < length ? source[index + 1] : "";

    if (mode === "code") {
      if (ch === "/" && nextCh === "/") {
        const endLine = source.indexOf("\n", index + 2);
        const end = endLine === -1 ? length : endLine + 1;
        out.push(source.slice(index, end));
        index = end;
        continue;
      }
      if (ch === "/" && nextCh === "*") {
        const endBlock = source.indexOf("*/", index + 2);
        const end = endBlock === -1 ? length : endBlock + 2;
        out.push(source.slice(index, end));
        index = end;
        continue;
      }
      if (ch === "'" || ch === '"') {
        const quote = ch;
        let cursor = index + 1;
        while (cursor < length) {
          if (source[cursor] === "\\") {
            cursor += 2;
            continue;
          }
          if (source[cursor] === quote) {
            cursor += 1;
            break;
          }
          cursor += 1;
        }
        out.push(source.slice(index, cursor));
        index = cursor;
        continue;
      }
      if (ch === "/") {
        const prevSlice = source.slice(Math.max(0, index - 32), index).trimEnd();
        const prevCh = prevSlice ? prevSlice[prevSlice.length - 1] : "";
        const prevWordMatch = prevSlice.match(/([a-zA-Z_$][\w$]*)$/);
        const prevWord = prevWordMatch ? prevWordMatch[1] : "";
        if (
          !prevCh ||
          "(=,:[!&|?{};\n+-*~^%<>".includes(prevCh) ||
          ["return", "case", "throw", "typeof", "void", "delete", "in", "of"].includes(prevWord)
        ) {
          let cursor = index + 1;
          let inClass = false;
          let found = false;
          while (cursor < length) {
            const rc = source[cursor];
            if (rc === "\\") {
              cursor += 2;
              continue;
            }
            if (rc === "[") {
              inClass = true;
            } else if (rc === "]") {
              inClass = false;
            } else if (rc === "/" && !inClass) {
              cursor += 1;
              while (cursor < length && /[a-z]/i.test(source[cursor])) {
                cursor += 1;
              }
              found = true;
              break;
            } else if (rc === "\n") {
              break;
            }
            cursor += 1;
          }
          if (found) {
            out.push(source.slice(index, cursor));
            index = cursor;
            continue;
          }
        }
      }
      if (ch === "`") {
        out.push("`");
        styleStateStack.push(false);
        mode = "tpl";
        index += 1;
        continue;
      }
      if (ch === "{") {
        braceDepth += 1;
      } else if (ch === "}") {
        if (
          braceDepthStack.length > 0 &&
          braceDepth === braceDepthStack[braceDepthStack.length - 1]
        ) {
          braceDepthStack.pop();
          out.push("}");
          mode = "tpl";
          index += 1;
          continue;
        }
        braceDepth -= 1;
      }
      out.push(ch);
      index += 1;
      continue;
    }

    if (mode === "tpl") {
      let cursor = index;
      while (cursor < length) {
        const tc = source[cursor];
        if (tc === "\\") {
          cursor += 2;
          continue;
        }
        if (tc === "`" || (tc === "$" && source[cursor + 1] === "{")) {
          break;
        }
        cursor += 1;
      }
      const rawQuasi = source.slice(index, cursor);
      const currentInStyle = styleStateStack[styleStateStack.length - 1] === true;
      const compacted = minifyTemplateQuasi(rawQuasi, isPureCssFile, currentInStyle);
      styleStateStack[styleStateStack.length - 1] = compacted.inStyleTag;
      out.push(compacted.text);

      if (cursor >= length) {
        index = cursor;
        break;
      }
      if (source[cursor] === "`") {
        out.push("`");
        styleStateStack.pop();
        mode = "code";
        index = cursor + 1;
      } else {
        out.push("${");
        braceDepthStack.push(braceDepth);
        mode = "code";
        index = cursor + 2;
      }
    }
  }

  return out.join("");
}

const templateMinifyPlugin = {
  name: "mj-template-minify",
  setup(build) {
    build.onLoad({ filter: /\.js$/ }, async (args) => {
      const source = await fs.promises.readFile(args.path, "utf8");
      const contents = compactJsTemplates(source, args.path);
      return { contents, loader: "js" };
    });
  },
};

const result = await esbuild.build({
  entryPoints: [ENTRY_FILE],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2020",
  outfile: OUT_FILE,
  metafile: true,
  plugins: [templateMinifyPlugin],
});

const outBytes = Object.values(result.metafile.outputs)[0]?.bytes || 0;
console.log(`Built dist/mj-ha-dashboard.js (${(outBytes / 1024).toFixed(1)} KB)`);
