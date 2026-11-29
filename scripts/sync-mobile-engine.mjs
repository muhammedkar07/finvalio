/**
 * Syncs FinValio's verified pure-TypeScript financial engines, US 50-state tax table,
 * rates.json, constants, and guides from the web app (src/) into mobile/src/engine/
 * so mobile stays 100% mathematically identical and standalone for EAS Build.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcRoot = path.join(root, "src");
const mobileEngineRoot = path.join(root, "mobile", "src", "engine");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyAndRewrite(srcRel, destRel) {
  const srcPath = path.join(srcRoot, srcRel);
  const destPath = path.join(mobileEngineRoot, destRel);
  ensureDir(path.dirname(destPath));
  let content = fs.readFileSync(srcPath, "utf8");
  // Rewrite web "@/" alias imports to mobile "@/engine/"
  content = content
    .replace(/from\s+"@\/config\/site"/g, 'from "@/engine/config/site"')
    .replace(/from\s+"@\/data\/rates\.json"/g, 'from "@/engine/data/rates.json"')
    .replace(/from\s+"@\/lib\/calculators\/([^"]+)"/g, 'from "@/engine/calculators/$1"')
    .replace(/from\s+"@\/lib\/calculators"/g, 'from "@/engine/calculators"')
    .replace(/from\s+"@\/lib\/i18n"/g, 'from "@/engine/i18n"')
    .replace(/from\s+"@\/lib\/us-states"/g, 'from "@/engine/us-states"');
  fs.writeFileSync(destPath, content, "utf8");
}

// 1. Copy rates.json, bank-rates.json & config/site.ts
copyAndRewrite("data/rates.json", "data/rates.json");
copyAndRewrite("data/bank-rates.json", "data/bank-rates.json");
copyAndRewrite("config/site.ts", "config/site.ts");
copyAndRewrite("lib/i18n.ts", "i18n.ts");
copyAndRewrite("lib/field-help.ts", "field-help.ts");
copyAndRewrite("lib/us-states.ts", "us-states.ts");
copyAndRewrite("lib/guides.ts", "guides.ts");

// 2. Copy all pure-TS calculators & registry
const calcDir = path.join(srcRoot, "lib", "calculators");
for (const file of fs.readdirSync(calcDir)) {
  if (file.endsWith(".ts")) {
    copyAndRewrite(`lib/calculators/${file}`, `calculators/${file}`);
  }
}

console.log(`Synced FinValio verified engine -> ${mobileEngineRoot}`);
