// scripts/build-standalone.mjs
// Folds dist/ into one self-contained HTML file: image-prompt-selector-standalone.html
// Framework spec: Web-App-Framework/docs/STANDALONE_BUILD_SPEC.md section 4.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ---- per-app settings ----
const APP_SLUG = 'image-prompt-selector';
const VARIANTS = ['desktop']; // add 'mobile' to opt in to <APP_SLUG>-standalone-mobile.html
const WORKERS = {
  // window global name: files concatenated in order (importScripts lines are stripped)
};
// ---------------------------

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function escapeInlineScript(code) {
  return code.replace(/<\/script>/gi, '<\\/script>');
}

const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const distHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(distHtmlPath)) {
  throw new Error(`Missing ${distHtmlPath}. Run "npm run build:dist" first.`);
}

let html = fs.readFileSync(distHtmlPath, 'utf8');

// 1. Inline stylesheet(s)
html = html.replace(
  /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
  (_match, href) => {
    const css = fs.readFileSync(path.resolve(distDir, href.replace(/^\.\//, '')), 'utf8');
    return `<style>\n${css.trim()}\n    </style>`;
  }
);

// 2. Inline the favicon as a data URI (or drop it if the file is missing)
html = html.replace(
  /<link\b[^>]*rel=["'](?:shortcut )?icon["'][^>]*>/gi,
  (tag) => {
    const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
    if (!href || /^data:/i.test(href)) return tag;
    const file = path.resolve(distDir, href.replace(/^\.?\//, ''));
    if (!fs.existsSync(file)) return '';
    const mime = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const dataUri = `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
    return tag.replace(href, () => dataUri);
  }
);

// 3. Extract module script(s); re-inserted at the end of <body>
const moduleScripts = [];
html = html.replace(
  /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>\s*/gi,
  (_match, src) => {
    moduleScripts.push(fs.readFileSync(path.resolve(distDir, src.replace(/^\.\//, '')), 'utf8'));
    return '';
  }
);
if (moduleScripts.length === 0) {
  throw new Error('Could not find built module script tag in dist/index.html');
}

// 4. Fail if anything still points at a separate local file
const appCode = moduleScripts.join('\n');
const assetsDir = path.join(distDir, 'assets');
const emittedAssets = fs.existsSync(assetsDir)
  ? fs.readdirSync(assetsDir).filter((f) => !/\.(js|css)$/.test(f)).map((f) => `assets/${f}`)
  : [];
const leftovers = [
  // emitted assets other than the JS/CSS we just inlined (e.g. images over assetsInlineLimit)
  ...emittedAssets,
  // markup and CSS references
  ...[...html.matchAll(/\b(?:src|href)=["'](?!data:|https?:|blob:|#)([^"']+)["']/gi)].map((m) => m[1]),
  ...[...html.matchAll(/url\(\s*["']?(?!data:|#)([^"')]+)/gi)].map((m) => m[1]),
  // JS references to public/ files, e.g. import logo from '/logo.svg'
  ...[...appCode.matchAll(/new URL\(\s*["'](?!data:|https?:|blob:)([^"']+)["']\s*,\s*import\.meta\.url/g)].map((m) => m[1]),
];
if (leftovers.length > 0) {
  throw new Error(`Not inlined (raise build.assetsInlineLimit or remove the reference): ${leftovers.join(', ')}`);
}

const inlineAppBlock = `    <script type="module">\n${escapeInlineScript(appCode)}\n    </script>`;
html = html.replace(/<\/body>/i, () => `${inlineAppBlock}\n  </body>`);

// 5. Worker / worklet code as string globals
const workerGlobals = Object.entries(WORKERS)
  .map(([name, files]) => {
    const code = files
      .map((f) => fs.readFileSync(path.join(rootDir, f), 'utf8'))
      .join('\n')
      .replace(/^\s*importScripts\([^)]*\);?\s*$/gm, '');
    return `window.${name} = ${escapeInlineScript(JSON.stringify(code))};`;
  })
  .join('\n');

// 6. One file per variant (--variant=desktop|mobile builds just that one)
const arg = process.argv.find((a) => a.startsWith('--variant='));
const variants = arg ? [arg.split('=')[1]] : VARIANTS;

for (const variant of variants) {
  const globals = `<script>window.__APP_VARIANT__ = ${JSON.stringify(variant)};\n${workerGlobals}</script>`;
  const page = html.replace(/<head>/i, () => `<head>\n    ${globals}`);
  const outFile = path.join(
    rootDir,
    variant === 'desktop' ? `${APP_SLUG}-standalone.html` : `${APP_SLUG}-standalone-${variant}.html`
  );
  fs.writeFileSync(outFile, page, 'utf8');
  console.log(`Built standalone bundle: ${outFile} (${(fs.statSync(outFile).size / 1024).toFixed(1)} KB)`);
}
