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

// CSS 压缩：去注释、折叠空白、去掉分隔符两侧空格。
// 字符串（引号内）原样保留；calc() 里的 +/- 两侧空格不能动，所以只处理 { } ; : , > 这几个分隔符。
function minifyCss(text) {
  const parts = [];
  let buf = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
    } else if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < text.length && text[j] !== ch) {
        if (text[j] === '\\') j += 1;
        j += 1;
      }
      parts.push({ text: buf, raw: false }, { text: text.slice(i, j + 1), raw: true });
      buf = '';
      i = j + 1;
    } else {
      buf += ch;
      i += 1;
    }
  }
  if (buf) parts.push({ text: buf, raw: false });
  return parts
    .map((part) =>
      part.raw
        ? part.text
        : part.text
            .replace(/\s+/g, ' ')
            .replace(/\s*([{};:,>])\s*/g, '$1'),
    )
    .join('')
    .replace(/;}/g, '}')
    .trim();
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
  // chunk 文件名只留 hash，少一截文件名前缀，几十条 import 加起来也能省几百字节
  chunkNames: '[hash]',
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
