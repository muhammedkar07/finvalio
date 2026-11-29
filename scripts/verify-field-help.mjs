import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const helpFile = path.join(root, "src", "lib", "field-help.ts");
const mobileHelpFile = path.join(root, "mobile", "src", "engine", "field-help.ts");

// 1. Ensure web & mobile field-help.ts stay 100% synchronized
const helpSrc = fs.readFileSync(helpFile, "utf8");
if (fs.existsSync(mobileHelpFile)) {
  const mobileSrc = fs.readFileSync(mobileHelpFile, "utf8");
  if (helpSrc !== mobileSrc) {
    console.error("FAIL: mobile/src/engine/field-help.ts is out of sync with src/lib/field-help.ts! Run: node scripts/sync-mobile-engine.mjs");
    process.exit(1);
  }
}

// 2. Load HELP_RULES cleanly by evaluating the pure rule table from field-help.ts
const startMarker = "const HELP_RULES: HelpRule[] = ";
const startIdx = helpSrc.indexOf(startMarker);
const endIdx = helpSrc.indexOf("];", startIdx);
if (startIdx === -1 || endIdx === -1) {
  console.error("FAIL: Could not locate HELP_RULES in src/lib/field-help.ts");
  process.exit(1);
}
const rulesExpr = helpSrc.slice(startIdx + startMarker.length, endIdx + 1);
const HELP_RULES = new Function(`return (${rulesExpr});`)();

function matchRule(label) {
  const normalized = label.replace(/İ/g, "i").toLowerCase();
  for (const r of HELP_RULES) {
    if (r.match.test(normalized)) return r;
  }
  return null;
}

function scanDir(dir, tag) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      if (f === "node_modules" || f === ".next" || f === "out") continue;
      out.push(...scanDir(full, tag));
      continue;
    }
    if (!f.endsWith(".tsx")) continue;
    const src = fs.readFileSync(full, "utf8");
    const re = new RegExp(`<${tag}[\\s\\S]*?/>`, "g");
    let m;
    while ((m = re.exec(src)) !== null) {
      const block = m[0];
      const hasExplicitHelp = /helpText=/.test(block);
      const labelIdx = block.indexOf("label=");
      let expr = "";
      if (labelIdx !== -1) {
        const start = labelIdx + 6;
        if (block[start] === '"') {
          const end = block.indexOf('"', start + 1);
          expr = block.slice(start, end + 1);
        } else if (block[start] === "{") {
          let depth = 0;
          for (let i = start; i < block.length; i++) {
            if (block[i] === "{") depth++;
            else if (block[i] === "}") {
              depth--;
              if (depth === 0) {
                expr = block.slice(start + 1, i).replace(/\s+/g, " ").trim();
                break;
              }
            }
          }
        }
      }
      out.push({ file: path.relative(root, full), expr, hasExplicitHelp });
    }
  }
  return out;
}

function extractLabels(expr) {
  if (/^"[^"]+"$/.test(expr)) {
    const s = JSON.parse(expr);
    return [{ tr: s, en: s }];
  }
  const pairs = [];
  const pairRe = /isTr\s*\?\s*(?:`([^`]+)`|"([^"]+)")\s*:\s*(?:`([^`]+)`|"([^"]+)")/g;
  let pm;
  while ((pm = pairRe.exec(expr)) !== null) {
    const tr = (pm[1] || pm[2]).replace(/\$\{[^}]+\}/g, "Texas");
    const en = (pm[3] || pm[4]).replace(/\$\{[^}]+\}/g, "Texas");
    pairs.push({ tr, en });
  }
  return pairs;
}

const all = [
  ...scanDir(path.join(root, "src"), "NumberField"),
  ...scanDir(path.join(root, "mobile"), "FinSliderField"),
];

const errors = [];
let checkedPairs = 0;

for (const item of all) {
  const pairs = extractLabels(item.expr);
  if (pairs.length === 0) {
    errors.push(`UNPARSED [${item.file}]: ${item.expr}`);
    continue;
  }
  for (const p of pairs) {
    checkedPairs++;
    if (item.hasExplicitHelp) continue;
    const rTr = matchRule(p.tr);
    const rEn = matchRule(p.en);
    if (!rTr || !rEn) {
      errors.push(`FALLBACK [${item.file}]: TR="${p.tr}" (${rTr?.id || "NONE"}) | EN="${p.en}" (${rEn?.id || "NONE"})`);
    } else if (rTr.id !== rEn.id) {
      errors.push(`MISMATCH [${item.file}]: TR="${p.tr}" (${rTr.id}) vs EN="${p.en}" (${rEn.id})`);
    } else {
      if (!/[ğüşöçıİĞÜŞÖÇ]/.test(rTr.tr)) {
        errors.push(`TR LANG LEAK [${rTr.id}]: ${rTr.tr}`);
      }
      if (/[ğüşöçıİĞÜŞÖÇ]/.test(rEn.en.replace(/TÜİK|Kıdem|İhbar|GİB/g, ""))) {
        errors.push(`EN LANG LEAK [${rEn.id}]: ${rEn.en}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} tooltip issues found across ${checkedPairs} TR/EN pairs:`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`ALL ${checkedPairs} TR/EN FIELD HELP TOOLTIP PAIRS PASSED (${HELP_RULES.length} rules, 0 fallbacks, 0 leaks)!`);
