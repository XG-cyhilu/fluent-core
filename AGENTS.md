# fluent-core

Fluent 2 的原生 TS 控件层。零依赖，不绑框架。给 WebView2 壳、Tauri 项目、裸页面轮着用。

不是 UI 框架，是样式层。不做布局、不做路由、不管业务状态。

## 三条纪律，违反就是重写

1. **零依赖。** 不引 Lit、FAST、React、任何状态库。产物里只有自己的代码和 CSS。
2. **受控。** 组件内部不存业务状态。值靠 `update()` 灌进来，交互靠事件抛出去。
3. **主题只走 CSS 变量。** 任何色值计算、主题判断都不许写进 TS。换肤就是换一份变量文件。

## 目录

```
fluent-core/
  src/
    core/
      reset.css       基础重置
      focus.css       焦点环
      motion.css      曲线与时长
      elevation.css   四档阴影
    tokens/
      tokens.css      生成物，来自官方 token
      tokens.ts       变量名常量与类型
    components/
      button/         button.css + button.ts
      icon-button/
      toggle/
      slider/
      progress/
      text-field/
      dropdown/
      list-item/
      card/
      panel/
    index.ts          统一导出
  scripts/
    gen-tokens.mjs    从官方 token 导出 CSS 变量
  dist/               构建产物，不进仓库
  package.json
  tsconfig.json
  build.mjs
```

## 组件形态

每个控件导出一个工厂，返回 DOM 加一个 update：

```ts
const btn = FButton({ label: '确定', appearance: 'primary' });
root.append(btn.element);
btn.update({ label: '取消' });
btn.addEventListener('click', () => {});
```

为什么不用 Web Components：React 18 传不进非标准属性，还得包一层，反而更麻烦。工厂函数在纯 TS、React、Vue 里都能直接使，React 那边 `useRef` + `useEffect` 调 `update` 就完事。

组件不许做的事：自己读全局状态、自己发网络请求、自己写 localStorage、自己起定时器。

## 控件

判据不是"Visual Desktop 用不用"，是"已知项目用不用"。目前确定要接的有两个：Visual Desktop（桌面壳）和 Void Craft Launcher Web Edition（启动器）。两者都出现、且高频的进 P0。

**P0 · 24 项**

button（primary / subtle / outline / transparent，含 icon、toggle 变体）、switch、slider、progress、spinner、text-field（input / textarea / search）、dropdown（select / combobox）、list + list-item、card、panel（dialog / drawer / sheet）、tooltip、divider、field、label、checkbox、radio-group、tablist、toast、badge + counter-badge、avatar + avatar-group、spin-button、search-box、table（基础行列表）、menu + context-menu。

**P1 · 7 项**

breadcrumb、message-bar、tag、popover、toolbar、info-label、skeleton。

**P2 · 5 项**

persona、color-picker + swatch-picker、date-picker + calendar、carousel、accordion。

**不做**

tree、data-grid（虚拟化表格引擎太重，自己做不了）；rating、rating-display；teaching-popover；nav（和 dock 抢位置）；overflow、fluent-provider、anchored-region、flipper、horizontal-scroller（内部原语，由上层自己实现）；number-field（并入 spin-button）；charts；time-picker；text、link、image（原生元素加 class 就够）。

### 一条硬约束：通用件必须薄

table 只给行、单元格、排序标记，虚拟滚动交给使用方。list 只给容器和条目，不做虚拟化。谁要功能谁自己叠。

库一旦变厚，桌面壳嫌它重、启动器嫌它不够，两边都骂。宁可让使用方多写二十行，也不让库背一个用不上的能力。

每接一个新项目，回看这张表一次。不然它会慢慢长成某一个项目的私有库。

### 公共骨架（比控件数量重要）

所有控件共用五件事，必须先抽到 `core/`，否则加到第二十个控件就开始飘：

- **尺寸三档**：small 24 / medium 32 / large 40。高度、内边距、字号一起变，不许单独调高度。
- **状态层**：hover、pressed 的 tint 叠加规则。
- **焦点环**：2px 双圈，`:focus-visible` 才显。
- **禁用态**：颜色降级，不响应指针。
- **圆角与过渡**：medium 4px / large 6px，过渡曲线统一。

控件本身只是"骨架 + 自己的皮"。骨架不统一，二十个控件就是二十种手感。

## token

变量名直接抄官方：`--colorNeutralForeground1`、`--spacingHorizontalM`、`--borderRadiusMedium`、`--fontSizeBase300`。

不要改成 kebab-case。改了就跟官方文档、官方 demo、官方 Figma 永久对不上。

`gen-tokens.mjs` 只干一件事：读官方 token，输出 `tokens.css`。这是生成物，手改无效。

组件私有变量一律用 `--fc-` 前缀，不许占官方命名空间。

## 规则层

这三样官方组件库不做，但 Fluent 2 的"手感"全在这里：

- **焦点环。** 2px 内圈 + 2px 外圈，用 `outline-offset` 分开画。只在键盘 Tab 时出现，鼠标点击不出现（`:focus-visible`）。
- **状态层。** hover 不换底色，叠一层半透明 tint；pressed 再叠一层。用 `::after` 或 inset 阴影实现，不许改 `background`。
- **四档 elevation。** shadow2 / shadow4 / shadow8 / shadow16，数值抄官方，不许自己调。
- **动效。** 进场 `cubic-bezier(0.33, 0, 0.67, 1)`，200ms；退场 150ms。统一走 `motion.css` 的变量，不许各处写死。

## 技术栈

TS + 纯 CSS。esbuild 打成 ESM，`tsc --noEmit` 查类型。

不写 SCSS / Less，不引 postcss。

## 不许做

- 不加主题切换逻辑进 TS。
- 不做日期选择器、表格、树、命令栏，那是下一个库的事。
- 不发布 npm。先当项目内目录用，等第二个项目真接了再拆包。
- 不为"通用"把接口做成万能参数对象。每个控件的 props 就那几个，写死。

## 验收

1. 十个控件同页渲染，零报错。
2. Tab 走一圈，焦点环位置对，鼠标点击不亮焦点环。
3. `dist` 里除自己的代码外没有任何依赖。
4. 换一份 `tokens.css`，整页配色跟着变，TS 一行没动。

## 给 AI 的规矩

- 改控件，css 和 ts 成对改，不许只改一边。
- 新增 CSS 变量先查 `tokens.css`，没有再回官方补。
- 不许在组件里 `import` 别的东西。
- 不确定写 TODO。
