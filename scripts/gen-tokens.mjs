// tokens 生成器。唯一职责：把官方 Fluent 2（web）主题输出成 CSS 变量与 TS 类型。
// 数值来自官方仓库快照 scripts/tokens.official.json（由 packages/tokens 的 webLightTheme / webDarkTheme 导出），
// 变量名保持官方驼峰，不转 kebab-case——转了就跟官方文档、demo、Figma 永久对不上。
// 更新快照：见 README「token 快照」一节，不要在这里手写色值。

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const snapshotFile = resolve(here, 'tokens.official.json');
const cssFile = resolve(here, '../src/tokens/tokens.css');
const tsFile = resolve(here, '../src/tokens/tokens.ts');

const snapshot = JSON.parse(readFileSync(snapshotFile, 'utf8'));
const light = snapshot.light;
const dark = snapshot.dark;
const differing = snapshot.differing ?? Object.keys(light).filter((name) => light[name] !== dark[name]);

function collectFiles(dir, ext) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(p, ext));
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

// 只保留源码里真正 var(--x) 引用到的 token；--fc-* 是运行时变量，不在快照里，自然被过滤。
const scanFiles = [
  ...collectFiles(resolve(here, '../src/core'), '.css'),
  ...collectFiles(resolve(here, '../src/components'), '.css'),
  resolve(here, '../demo/index.html'),
];
const used = new Set();
for (const file of scanFiles) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/var\(\s*--([A-Za-z0-9_-]+)/g)) {
    if (m[1] in light) used.add(m[1]);
  }
}
const usedNames = [...used].sort((a, b) => a.localeCompare(b));

const sorted = (names) => names.slice().sort((a, b) => a.localeCompare(b));
const decl = (name, value) => `  --${name}: ${value};`;
const block = (selector, names) =>
  `${selector} {\n${sorted(names)
    .map((name) => decl(name, dark[name]))
    .join('\n')}\n}`;

const all = usedNames;
const fixed = all.filter((name) => !differing.includes(name));
const differingUsed = differing.filter((name) => used.has(name));

const cssHeader = `/* ------------------------------------------------------------------
 * tokens.css —— 生成物，手改无效。
 * 生成：node scripts/gen-tokens.mjs
 * 来源：Fluent UI 官方仓库 packages/tokens（web 主题，快照提交 ${snapshot.meta?.commit ?? 'unknown'}）
 * 变量名保持官方驼峰；换肤 = 换一份本文件，TS 一行不用动。
 * ------------------------------------------------------------------ */`;

const css = [
  cssHeader,
  '',
  `:root {\n${all.map((name) => decl(name, light[name])).join('\n')}\n}`,
  '',
  `/* 实际引用 ${all.length} 个变量；其中深色主题有差异的 ${differingUsed.length} 个（其余 ${fixed.length} 个固定） */`,
  block("[data-theme='dark']", differingUsed),
  '',
  `@media (prefers-color-scheme: dark) {\n${block(":root:not([data-theme='light'])", differingUsed)}\n}`,
  '',
].join('\n');

const ts = `// token 变量名的常量与类型。生成物，手改无效（源：scripts/gen-tokens.mjs）。
// 只做「名字 → var(--名字)」的映射，不碰色值、不做主题判断——换肤靠换 tokens.css。

/** 源码实际引用到的 token 名（不含 -- 前缀、驼峰原样），共 ${all.length} 个。 */
export type TokenName =
${all.map((name) => `  | '${name}'`).join('\n')};

/** 组件私有变量前缀，不许占官方命名空间。 */
export const FC_PREFIX = '--fc';

/** \`token('borderRadiusMedium')\` → \`var(--borderRadiusMedium)\` */
export function token(name: TokenName): string {
  return \`var(--\${name})\`;
}

/** 组件私有变量：\`fcVar('tint')\` → \`var(--fc-tint)\` */
export function fcVar(name: string): string {
  return \`var(\${FC_PREFIX}-\${name})\`;
}

/** 尺寸三档，公共骨架用 */
export type FluentSize = 'small' | 'medium' | 'large';
`;

mkdirSync(dirname(cssFile), { recursive: true });
writeFileSync(cssFile, css, 'utf8');
writeFileSync(tsFile, ts, 'utf8');
console.log(
  `tokens 已生成：${all.length} 个实际引用变量（${differingUsed.length} 个随主题变化，${fixed.length} 个固定）→ ${cssFile} / ${tsFile}`,
);
