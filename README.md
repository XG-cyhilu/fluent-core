# fluent-core

Fluent 2 的原生 TS 控件层。零依赖，不绑框架，给 WebView2 壳 / Tauri 项目 / 裸页面轮着用。

不是 UI 框架，是样式层：不做布局、不做路由、不管业务状态。

## 三条纪律

1. **零依赖**：产物里只有自己的代码和 CSS（`dist/fluent-core.js` 里 0 个 `from "..."`）。
2. **受控**：组件内部不存业务状态。值靠 `update()` 灌进来，交互靠事件抛出去。
3. **主题只走 CSS 变量**：任何色值都不写在 TS 里。换肤 = 换一份 `tokens.css`。

## 用法

```ts
import { FButton } from './fluent-core.js';

const btn = FButton({ label: '确定', appearance: 'primary' });
root.append(btn.element);
btn.addEventListener('click', () => save());
btn.update({ label: '保存中…', disabled: true });
```

样式两份一起引：

```html
<link rel="stylesheet" href="./dist/fluent-core.css" />
<script type="module" src="./dist/fluent-core.js"></script>
```

深色主题给 `<html>` 或任意容器加 `data-theme="dark"`；不写则跟随系统（`prefers-color-scheme`）。TS 一行不用动。

## 命令

```bash
npm install
npm run tokens     # 生成 src/tokens/tokens.css
npm run typecheck  # tsc --noEmit
npm run build      # dist/fluent-core.js + dist/fluent-core.css
npm run demo       # 构建 demo/app.js
node scripts/serve.mjs 8123   # 本地预览 http://127.0.0.1:8123/demo/index.html
```

## 目录

```
src/
  core/        reset / motion / elevation / focus / base（公共骨架）
  tokens/      tokens.css（生成物）+ tokens.ts（变量名常量）
  components/  每个控件一对 css/ts，互不 import
scripts/
  gen-tokens.mjs   官方 token → tokens.css
  serve.mjs        本地静态服务（演示用）
demo/            index.html + demo.ts（控件总览）
```

## 已接控件

P0 24 项已全部落地：button（含 icon / toggle 变体）、icon-button、switch、checkbox、radio-group、slider、progress、spinner、text-field（input / textarea / search）、field、label、card、divider、list + list-item、badge + counter-badge、avatar + avatar-group、tooltip、tablist、toast、dropdown、panel（dialog / drawer / sheet）、table、menu + context-menu、spin-button、search-box。

P1 7 项也已落地：breadcrumb、message-bar、tag、popover、toolbar、info-label、skeleton。

P2 五项已落地：persona、color-picker + swatch-picker、date-picker + calendar、carousel、accordion。

> `AGENTS.md` 的「不许做」里还留着一条「不做日期选择器」，跟 P2 表里的 date-picker 冲突。这里按 P2 表执行：date-picker 只做「框 + 弹层」，日历本体是独立 `FCalendar`，两者都不做时区换算、不做日期区间、不做业务格式化。
>
> `AGENTS.md` 的目录清单只列了四份 core css，实际多一份 `base.css` 放公共骨架（尺寸三档、状态层、禁用、圆角过渡）。四份规则层没动，骨架单独成文件。

## 约定

- 尺寸只有三档：`small 24 / medium 32 / large 40`，高度、内边距、字号一起变。
- 状态层只叠 tint，不改 `background`；禁用态降级颜色且不响应指针。
- 焦点环 2px 内圈 + 2px 外圈，只走 `:focus-visible`。
- elevation 只用 `shadow2 / 4 / 8 / 16`；动效只走 `motion.css` 的变量。
- 组件里不许 `import` 别的东西，也不许自己读全局状态、发请求、写 localStorage、起定时器。
