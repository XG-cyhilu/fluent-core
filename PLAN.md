# fluent-core 交付计划

## 现状

- 37 个组件，css 与 ts 成对，`src` 结构符合约定。
- 视觉实现已达规范：圆角 4px、字重仅 regular/semibold、状态走 token 变体、尺寸三档、`prefers-reduced-motion` 有处理。
- 交付层缺口：`dist` 只有 `fluent-core.js`（99.9KB）和 `fluent-core.css`（164.5KB），无类型声明、无入口声明、无压缩、无法按需。

一句话：**自己用够，给别人用不够。**

## 目标

一个别的项目 `npm i` 之后能直接跑的状态：

```ts
import { FButton } from 'fluent-core/button';
import 'fluent-core/css/button';
```

且 TS 有类型、体积按需、压缩后全量 JS ≤ 30KB。

## 五件事

### 1. 修拼写（1 分钟）

`src/index.ts` 第 49 行：

```ts
FBadeAppearance,   // 改成 FBadgeAppearance
```

### 2. minify（5 分钟）

`build.mjs` 两处 build 都加：

```js
minify: true,
```

CSS 合并时顺手做一次基础压缩：去掉注释头和多余空行即可，不要引入依赖。

### 3. 入口与类型声明（15 分钟）

`package.json` 增加：

```json
"main": "./dist/index.js",
"module": "./dist/index.js",
"types": "./dist/index.d.ts",
"exports": {
  ".": {
    "types": "./dist/index.d.ts",
    "import": "./dist/index.js"
  },
  "./css": "./dist/fluent-core.css",
  "./css/tokens": "./dist/css/tokens.css",
  "./css/core": "./dist/css/core.css",
  "./css/*": "./dist/css/components/*.css",
  "./*": {
    "types": "./dist/components/*/*.d.ts",
    "import": "./dist/components/*/*.js"
  }
}
```

`types` 必须排在 `import` 前面，否则 TS 解析不到。

### 4. 出 d.ts（30 分钟）

`tsconfig` 是 `noEmit: true`，所以 esbuild 不管类型。新建 `tsconfig.build.json`：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "declaration": true,
    "emitDeclarationOnly": true,
    "outDir": "dist"
  },
  "include": ["src/**/*.ts"]
}
```

`package.json`：

```json
"build": "node build.mjs && tsc -p tsconfig.build.json"
```

产物会保持目录结构，即 `dist/components/button/button.d.ts`，与上面 exports 的 `./dist/components/*/*.d.ts` 对得上。

### 5. 多入口与按需 CSS（约 4 小时）

**JS 多入口**：`build.mjs` 里遍历组件目录，按实际 ts 文件名建 entry（注意 `list-item` 目录里是 `list.ts`，不能按目录名猜）：

```js
const compEntries = {};
for (const dir of readdirSync(join(root, 'src/components'), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const f of readdirSync(join(root, 'src/components', dir.name))) {
    if (!f.endsWith('.ts')) continue;
    const base = f.replace(/\.ts$/, '');
    compEntries[`components/${dir.name}/${base}`] = join(root, 'src/components', dir.name, f);
  }
}

await esbuild.build({
  entryPoints: { index: join(root, 'src/index.ts'), ...compEntries },
  outdir: join(root, 'dist'),
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  legalComments: 'none',
});
```

`splitting: true` 会把共享代码抽成 chunk，避免每个组件各带一份 tokens 逻辑。**必须用 `outdir`，不能再用 `outfile`。**

**CSS 分段**：与 JS 同结构，产出三份：

- `dist/css/tokens.css`
- `dist/css/core.css`
- `dist/css/components/<name>.css`

同时保留 `dist/fluent-core.css` 全量版，给不想按需的人用。

## 顺序与工时

| 步骤 | 内容 | 工时 |
| --- | --- | --- |
| 1 | 修拼写 | 1 分钟 |
| 2 | minify | 5 分钟 |
| 3 | exports / types | 15 分钟 |
| 4 | d.ts | 30 分钟 |
| 5 | 多入口 + 按需 CSS | 4 小时 |

1–4 做完就能给别人用了，第 5 步是把体积压下来的优化。

## 验收

1. `npm run build` 一次通过，产出 `dist/index.js`、`dist/index.d.ts`、`dist/fluent-core.css`、`dist/components/*/*.js`、`dist/components/*/*.d.ts`。
2. 新建一个 TS 测试项目，`import { FButton } from 'fluent-core/button'` 能运行，`appearance` 有类型提示。
3. 只引一个组件时，实际载入 JS ≤ 8KB（压缩后）。
4. 只引 `css/button` 时，样式完整，无缺 token。
5. `dist/index.js` 压缩后 ≤ 30KB。

## 不做

- 不发 npm。先本地目录 / git 依赖。
- 不做 CJS 版本，只出 ESM。
- 不做 SSR，组件依赖 DOM。
- 不为体积做代码拆分以外的事，比如按需注册。
