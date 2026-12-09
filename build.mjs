// 构建：TS 打成一个 ESM（零依赖），CSS 按固定顺序拼成一份。
// 用法：node build.mjs          → dist/fluent-core.js + dist/fluent-core.css
//      node build.mjs --demo   → 额外构建 demo/app.js

import * as esbuild from 'esbuild';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const withDemo = process.argv.includes('--demo');

// CSS 顺序：token → core（reset 打头）→ components（按目录名排序）
const coreOrder = ['reset.css', 'motion.css', 'elevation.css', 'focus.css', 'base.css'];

function collectCss() {
  const files = [];
  files.push(join(root, 'src/tokens/tokens.css'));
  for (const name of coreOrder) {
    const p = join(root, 'src/core', name);
    if (existsSync(p)) files.push(p);
  }
  const compRoot = join(root, 'src/components');
  if (existsSync(compRoot)) {
    for (const dir of readdirSync(compRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!dir.isDirectory()) continue;
      for (const f of readdirSync(join(compRoot, dir.name)).filter((n) => n.endsWith('.css')).sort()) {
        files.push(join(compRoot, dir.name, f));
      }
    }
  }
  return files;
}

function concatCss(outFile) {
  const files = collectCss();
  const chunks = files.map((f) => {
    const label = f.replace(root, '').replace(/\\/g, '/');
    return `/* ---- ${label} ---- */\n${readFileSync(f, 'utf8').trim()}\n`;
  });
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, chunks.join('\n'), 'utf8');
  return files.length;
}

await esbuild.build({
  entryPoints: [join(root, 'src/index.ts')],
  outfile: join(root, 'dist/fluent-core.js'),
  bundle: true,
  format: 'esm',
  target: 'es2020',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
});

const count = concatCss(join(root, 'dist/fluent-core.css'));
console.log(`CSS 已合并：${count} 个文件 → dist/fluent-core.css`);

if (withDemo) {
  await esbuild.build({
    entryPoints: [join(root, 'demo/demo.ts')],
    outfile: join(root, 'demo/app.js'),
    bundle: true,
    format: 'esm',
    target: 'es2020',
    sourcemap: false,
    logLevel: 'info',
  });
  console.log('demo 已构建：demo/app.js');
}
