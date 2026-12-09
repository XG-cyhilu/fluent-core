// 构建：TS 打成 ESM（零依赖、可整包也可按组件），CSS 出全量 + 分段。
// 用法：node build.mjs          → dist/index.js、dist/components/**、dist/css/**、dist/fluent-core.css
//      node build.mjs --demo   → 额外构建 demo/app.js

import * as esbuild from 'esbuild';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const withDemo = process.argv.includes('--demo');
const compRoot = join(root, 'src/components');

// CSS 顺序：token → core（reset 打头）→ components（按目录名排序）
const coreOrder = ['reset.css', 'motion.css', 'elevation.css', 'focus.css', 'base.css'];

function minifyCss(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('');
}

function readCss(files) {
  return minifyCss(
    files
      .map((f) => `/* ---- ${f.replace(root, '').replace(/\\/g, '/')} ---- */\n${readFileSync(f, 'utf8').trim()}\n`)
      .join('\n'),
  );
}

function writeCss(outFile, text) {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, text, 'utf8');
}

function componentDirs() {
  if (!existsSync(compRoot)) return [];
  return readdirSync(compRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));
}

function componentEntries() {
  const entries = {};
  for (const dir of componentDirs()) {
    for (const f of readdirSync(join(compRoot, dir.name)).filter((n) => n.endsWith('.ts')).sort()) {
      const base = f.replace(/\.ts$/, '');
      entries[`components/${dir.name}/${base}`] = join(compRoot, dir.name, f);
    }
  }
  return entries;
}

// 构建前只清 JS，保留 tsc 产出的 .d.ts
function cleanJs(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) cleanJs(p);
    else if (entry.name.endsWith('.js')) unlinkSync(p);
  }
}

function buildCss() {
  const coreFiles = coreOrder.map((n) => join(root, 'src/core', n)).filter((p) => existsSync(p));
  const all = [join(root, 'src/tokens/tokens.css'), ...coreFiles];
  const componentSections = [];

  for (const dir of componentDirs()) {
    const files = readdirSync(join(compRoot, dir.name))
      .filter((n) => n.endsWith('.css'))
      .sort()
      .map((n) => join(compRoot, dir.name, n));
    if (!files.length) continue;
    all.push(...files);
    componentSections.push({ name: dir.name, files });
  }

  writeCss(join(root, 'dist/fluent-core.css'), readCss(all));
  writeCss(join(root, 'dist/css/tokens.css'), readCss([join(root, 'src/tokens/tokens.css')]));
  writeCss(join(root, 'dist/css/core.css'), readCss(coreFiles));
  for (const section of componentSections) {
    // 单组件 CSS 自带 token/core 依赖，外面只引一个文件也不会缺变量
    const body = readCss(section.files);
    writeCss(
      join(root, 'dist/css/components', `${section.name}.css`),
      `@import '../tokens.css';\n@import '../core.css';\n${body}`,
    );
  }
  return all.length;
}

cleanJs(join(root, 'dist'));

await esbuild.build({
  entryPoints: {
    index: join(root, 'src/index.ts'),
    'tokens/tokens': join(root, 'src/tokens/tokens.ts'),
    ...componentEntries(),
  },
  outdir: join(root, 'dist'),
  bundle: true,
  splitting: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  charset: 'utf8',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
});

const count = buildCss();
console.log(`CSS 已合并：${count} 个文件 → dist/fluent-core.css（另有 dist/css/ 分段）`);

if (withDemo) {
  await esbuild.build({
    entryPoints: [join(root, 'demo/demo.ts')],
    outfile: join(root, 'demo/app.js'),
    bundle: true,
    format: 'esm',
    target: 'es2020',
    minify: true,
    sourcemap: false,
    logLevel: 'info',
  });
  console.log('demo 已构建：demo/app.js');
}
