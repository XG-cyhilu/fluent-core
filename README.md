# fluent-core

[![CI](https://github.com/XG-cyhilu/fluent-core/actions/workflows/ci.yml/badge.svg)](https://github.com/XG-cyhilu/fluent-core/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Fluent 2 的原生 TS 控件层。零依赖，不绑框架，给 WebView2 壳 / Tauri 项目 / 裸页面轮着用。

不是 UI 框架，是样式层：不做布局、不做路由、不管业务状态。

## 三条纪律

1. **零依赖**：产物里只有自己的代码和 CSS（`dist/` 里没有一条指向外部包的 `from`）。
2. **受控**：组件内部不存业务状态。值靠 `update()` 灌进来，交互靠事件抛出去。
3. **主题只走 CSS 变量**：任何色值都不写在 TS 里。换肤 = 换一份 `tokens.css`。

## 用法

```ts
import { FButton } from 'fluent-core';
import 'fluent-core/css/button';

const btn = FButton({ label: '确定', appearance: 'primary' });
root.append(btn.element);
btn.addEventListener('click', () => save());
btn.update({ label: '保存中…', disabled: true });
```

按需只拿一个组件，JS 和 CSS 都走子路径；组件 CSS 自带 token/core 依赖，不用另外补：

```ts
import { FButton } from 'fluent-core/button';
import 'fluent-core/css/button';
```

想一次全量引入：

```ts
import { FButton, FCard, FMenu } from 'fluent-core';
import 'fluent-core/css';           // 全部样式
// import 'fluent-core/css/tokens'; // 只要变量
// import 'fluent-core/css/core';   // 只要 reset / 焦点 / 动效
```

直接挂 DOM 也行：

```html
<link rel="stylesheet" href="./node_modules/fluent-core/dist/fluent-core.css" />
<script type="module">
  import { FButton } from './node_modules/fluent-core/dist/index.js';
  document.body.append(FButton({ label: '确定' }).element);
</script>
```

深色主题给 `<html>` 或任意容器加 `data-theme="dark"`；不写则跟随系统（`prefers-color-scheme`）。TS 一行不用动。

## 无障碍

复合控件按原生语义补齐 ARIA 与键盘，鼠标行为不变：

- `dropdown`：`aria-haspopup/expanded/controls`、`role=listbox` + `option`，打开后焦点在列表上，用 `aria-activedescendant` 移动；Up/Down/Home/End、Enter/Space 选中、Esc 关闭回 trigger。
- `tablist`：`role=tablist` + `tab`，`panelId` 决定 `aria-controls`；Left/Right/Home/End 切换，roving `tabindex`。
- `menu` / 右键菜单：`menu` + `menuitem(/checkbox)`，Up/Down/Home/End、首字母跳转；右键菜单打开进第一项，Esc 关闭并归还焦点。
- `panel`：`role=dialog` + `aria-modal` + `aria-labelledby`，打开进第一个可聚焦元素，Tab 在内部循环，Esc 走 `dismiss`，关闭归还焦点。
- `progress` / `spinner`：`role=progressbar`，不确定态 `aria-busy`；`toast` / `message-bar`：错误/警告 `role=alert`，其余 `role=status` + `aria-live`。
- `tooltip`：气泡 `role=tooltip` + 唯一 `id`，触发元素 `aria-describedby` 指过去。
- `field` 自动把 label、hint、validation 和输入框用 `for` / `aria-describedby` / `aria-invalid` 串起来；`search-box` 默认 `aria-label=搜索`。
- `list` 默认 `role=list` + `listitem`；要可选中就传 `role='listbox'`，条目传 `role='option'`。

键盘与读屏断言跑在 jsdom 里，覆盖上面八类复合控件。

### tablist 与 tabpanel 配对

库只负责 tab 条，面板由使用方提供。`panelId` 会把每个 tab 的 `aria-controls` 指过去；面板必须有 `role="tabpanel"`、`aria-labelledby` 指向当前选中 tab，并自己维护 `hidden`：

```ts
const panel = document.createElement('div');
panel.id = 'panel-1';
panel.setAttribute('role', 'tabpanel');
panel.tabIndex = 0;

const tabs = FTablist({
  tabs: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }],
  selected: 'a',
  panelId: panel.id,
});

const syncPanel = () => {
  const active = tabs.element.querySelector('[aria-selected="true"]');
  if (active?.id) panel.setAttribute('aria-labelledby', active.id);
};
syncPanel();
tabs.addEventListener('change', (event) => {
  tabs.update({ selected: (event as CustomEvent<{ value: string }>).detail.value });
  syncPanel();
});
```

```html
<div id="panel-1" role="tabpanel" aria-labelledby="tab-1" hidden></div>
```

### 多语言可访问名

组件默认名是中文，可以在应用启动时统一覆盖。优先级：`options.ariaLabel` → 全局配置 → 内置中文：

```ts
import { setFluentLabels } from 'fluent-core';

setFluentLabels({
  dropdown: 'Dropdown',
  tablist: 'Tabs',
  spinner: 'Loading',
  menu: 'Menu',
  contextMenu: 'Context menu',
  panel: 'Dialog',
  breadcrumb: 'Breadcrumb',
  search: 'Search',
  close: 'Close',
  dismiss: 'Dismiss',
  actions: 'Actions',
});
```

## 命令

```bash
npm install
npm run tokens     # 生成 src/tokens/tokens.css
npm run typecheck  # tsc --noEmit
npm run build      # dist/index.js + dist/components/** + dist/css/** + dist/fluent-core.css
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

P2 五项已落地，并按官方仓库对齐：persona（6 档尺寸、4 行文字、PresenceBadge 同尺寸）、color-picker + swatch-picker、date-picker + calendar（196 宽网格、6 行、相邻月补位）、carousel（官方 NavButton 圆点与半透明箭头）、accordion（44 高 header、左 chevron、单开/可收起规则）。

> `AGENTS.md` 的「不许做」里还留着一条「不做日期选择器」，跟 P2 表里的 date-picker 冲突。这里按 P2 表执行：date-picker 只做「框 + 弹层」，日历本体是独立 `FCalendar`，两者都不做时区换算、不做日期区间、不做业务格式化。
>
> `AGENTS.md` 的目录清单只列了四份 core css，实际多一份 `base.css` 放公共骨架（尺寸三档、状态层、禁用、圆角过渡）。四份规则层没动，骨架单独成文件。

## token 快照

`src/tokens/tokens.css` 与 `tokens.ts` 都由 `scripts/gen-tokens.mjs` 生成，数值来自官方仓库快照 `scripts/tokens.official.json`（459 个变量，315 个随主题变化）。快照由 `packages/tokens` 的 `webLightTheme` / `webDarkTheme` 导出，记录在 `meta.commit`。

生成器会扫 `src/core`、`src/components` 和 `demo/index.html` 里的 `var(--x)`，只输出实际引用到的 token（当前 143 个，其中 73 个随主题变化）。`--fc-*` 是运行时变量，不在快照里，也不会被误删。

刷新快照（需要本地有 fluentui 克隆，例如 `D:\dev\GitHubClone\fluentui`）：

```bash
# 1. 用 esbuild 把 packages/tokens/src/themes/web/index.ts 打成临时 ESM
# 2. import { webLightTheme, webDarkTheme }，逐项 String() 后写入 { meta, light, dark, differing }
# 3. node scripts/gen-tokens.mjs
```

不要手改 `tokens.css` / `tokens.ts`；要补变量，先补快照。

## 约定

- 尺寸只有三档：`small 24 / medium 32 / large 40`，高度、内边距、字号一起变。
- 状态层只叠 tint，不改 `background`；禁用态降级颜色且不响应指针。
- 焦点环 2px 内圈 + 2px 外圈，只走 `:focus-visible`。
- elevation 只用 `shadow2 / 4 / 8 / 16`；动效只走 `motion.css` 的变量。
- 组件里不许 `import` 别的东西，也不许自己读全局状态、发请求、写 localStorage、起定时器。

## License

MIT © XG-cyhilu
