// 校验 dist 里没有指向外部包的 import（零依赖是硬约束）
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) files.push(p);
  }
})(dist);

const bad = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)) {
    const spec = m[1];
    if (!spec.startsWith('.') && !spec.startsWith('node:')) bad.push(`${f}: ${spec}`);
  }
}
if (bad.length) {
  console.error('产物里出现外部依赖：\n' + bad.join('\n'));
  process.exit(1);
}
console.log(`零依赖校验通过：${files.length} 个 js，无外部 import。`);
