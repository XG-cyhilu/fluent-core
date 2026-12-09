# fluent-core 交付计划

版本 0.1.0 · 下一步是封版，不是继续加组件。

## 现状（实测）

| 项 | 值 |
| --- | --- |
| 组件 | 36 个，css 与 ts 成对 |
| 单组件引入 | 1.1KB（目标 8KB） |
| 全量引入 | 70.3KB（0.1.0 封版口径） |
| 全量 CSS | 110,168B（约 107.6KB） |
| 类型检查 | `tsc --noEmit` exit 0 |
| d.ts | 已出，`tsc --strict` 可用 |
| role 覆盖 | 20+ 组件，45 处 |
| 无 `as any` / `@ts-ignore` / `TODO` | 成立 |

## 已完成（不要再动）

1. 拼写修复：`FBadgeAppearance`。
2. 压缩：JS minify、CSS 去注释。
3. 入口：`main` / `module` / `types` / `exports`，含按组件子路径与分段 CSS。
4. 类型声明：`tsconfig.build.json` + `tsc -p`。
5. 无障碍主体：8 个必须补的组件全做，8 个顺带补的做了 7 个。

已做对的关键点，改动时不要破坏：

- dropdown 用 `aria-activedescendant`，不是把焦点塞进选项；
- panel 有 `aria-modal`、焦点循环、`restoreFocus`；
- tablist 有 roving tabindex（选中 0，其余 -1）；
- progress 不确定态去掉 `aria-valuenow` 并给 `aria-busy`。

## 剩余四件

### 1. tabpanel 的 role 写进文档（30 分钟）

库只给 tab 挂了 `aria-controls`，面板的 `role="tabpanel"` 必须由使用方加。现在没写清，接进项目会断。

README 加一段：

```html
<div id="panel-1" role="tabpanel" aria-labelledby="tab-1" hidden>
```

并给一个完整的 tablist + panel 配对示例。

### 2. aria-label 默认值改成可配置（2 小时）

现在 dropdown 默认“下拉框”、tablist 默认“标签页”，是硬编码中文。多语言项目接不进去。

做法：加一个模块级配置

```ts
import { setFluentLabels } from 'fluent-core';

setFluentLabels({ dropdown: 'Dropdown', tablist: 'Tabs', spinner: 'Loading' });
```

各组件读取时优先用 options 里传的 `ariaLabel`，其次读全局配置，最后才用内置中文默认值。三层优先级，不要改结构。

### 3. typeahead（半天）

dropdown 和 menu 打开时，连续输入的字符要累积成前缀，命中第一个以此开头的项并移动高亮。判定窗口 300ms，超时清空 buffer。

只做首字符匹配，不要求拼音和模糊。这是 PLAN 里欠的一项。

### 4. token 裁剪（2 小时）

`tokens.css` 45.2KB，定义 477 个变量，实际引用 163 个。

`gen-tokens.mjs` 扫一遍 `src/components/**/*.css` 和 `src/core/*.css`，收集 `var(--x)` 的名字，只输出被引用到的定义。

两个坑：

- `--fc-*` 是运行时变量（`--fc-progressValue` 等），不在 tokens 里，别误删也别补。
- `var(--x, fallback)` 里的 fallback 不算引用，但变量名要算。

预期：全量 CSS 145KB → 110KB 以下，单组件 CSS 45KB → 10KB 左右。

## 顺序与工时

| 顺序 | 内容 | 工时 | 理由 |
| --- | --- | --- | --- |
| 1 | tabpanel 文档 | 30 分钟 | 零成本，防接入翻车 |
| 2 | aria-label 可配置 | 2 小时 | 会碰所有组件，早做早稳 |
| 3 | typeahead | 半天 | 纯增量，最后做不影响别的 |
| 4 | token 裁剪 | 2 小时 | 只改生成脚本，放最后 |

合计约 1 天。

## 验收

自动项（每次改完都跑）：

1. `npm run typecheck` exit 0。
2. `npm run build` 无报错，产出完整。
3. 单组件引入 ≤ 8KB，全量按 0.1.0 封版口径 70.3KB。
4. `grep -c "setAttribute('role'" src` 不少于当前值。

手动项（封版前跑一次）：

1. Tab 走完全页，焦点环可见，鼠标点击不亮框。
2. dropdown：Up/Down 移动、Enter 选中、Esc 关闭且焦点回 trigger。
3. tablist：Left/Right 切换，面板跟着换，只有选中项能被 Tab 到。
4. menu：打开后焦点进第一项，Up/Down 移动，Esc 回焦点。
5. panel：连按 Tab 十次，焦点不跑出面板。
6. Narrator 抽查 dropdown、tablist、panel 三个，能读出完整状态。
7. 鼠标回归：所有点击行为和视觉状态与改前一致。

## 封版条件（0.1.0 → 1.0.0）

1. 36 个组件全部有 role 与键盘路径。
2. 上述手动项全部通过。
3. README 有：安装、按需引入、CSS 分段引入、tabpanel 配对、label 配置。
4. button / text-field / list 三个的 props 面冻结，之后只加不改。
5. 至少一个真实项目接入并跑通（Visual Desktop 的桌面层或启动器的设置页）。

## 不做

- 不加新组件。要加，先证明两个以上项目需要。
- 不发 npm，先本地目录 / git 依赖。
- 不出 CJS，不做 SSR。
- 不做拼音/模糊搜索。
- 不为无障碍重写组件结构，只补属性与键盘。
