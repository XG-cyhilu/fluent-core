// tokens.css 生成器。唯一职责：把官方 Fluent 2（web）token 输出成 CSS 变量。
// 变量名保持官方驼峰，不转 kebab-case——转了就跟官方文档、demo、Figma 永久对不上。
// 数值以官方 @fluentui/tokens 的 web 值为准；新增变量先回官方核对，别在这里拍脑袋。

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outFile = resolve(here, '../src/tokens/tokens.css');

/** 随主题变化的：{ 变量名: [light, dark] } */
const themed = {
  colorNeutralForeground1: ['#242424', '#ffffff'],
  colorNeutralForeground2: ['#424242', '#d6d6d6'],
  colorNeutralForeground2Hover: ['#242424', '#e0e0e0'],
  colorNeutralForeground2Pressed: ['#242424', '#e0e0e0'],
  colorNeutralForeground3: ['#616161', '#adadad'],
  colorNeutralForeground3Hover: ['#424242', '#d6d6d6'],
  colorNeutralForeground4: ['#707070', '#999999'],
  colorNeutralForegroundDisabled: ['#bdbdbd', '#5c5c5c'],
  colorNeutralForegroundInverted: ['#ffffff', '#242424'],
  colorNeutralForegroundOnBrand: ['#ffffff', '#ffffff'],

  colorNeutralBackground1: ['#ffffff', '#292929'],
  colorNeutralBackground1Hover: ['#f5f5f5', '#3d3d3d'],
  colorNeutralBackground1Pressed: ['#e0e0e0', '#1f1f1f'],
  colorNeutralBackground1Selected: ['#ebebeb', '#383838'],
  colorNeutralBackground2: ['#fafafa', '#242424'],
  colorNeutralBackground2Hover: ['#f0f0f0', '#333333'],
  colorNeutralBackground3: ['#f5f5f5', '#1f1f1f'],
  colorNeutralBackground4: ['#f0f0f0', '#1a1a1a'],
  colorNeutralBackground5: ['#ebebeb', '#141414'],
  colorNeutralBackground6: ['#e6e6e6', '#0f0f0f'],
  colorNeutralBackgroundDisabled: ['#f0f0f0', '#141414'],
  colorNeutralBackgroundInverted: ['#292929', '#ffffff'],
  colorTransparentBackground: ['transparent', 'transparent'],
  colorSubtleBackground: ['transparent', 'transparent'],
  colorSubtleBackgroundHover: ['#f5f5f5', '#383838'],
  colorSubtleBackgroundPressed: ['#e0e0e0', '#2e2e2e'],
  colorSubtleBackgroundSelected: ['#ebebeb', '#333333'],

  colorNeutralStroke1: ['#d1d1d1', '#666666'],
  colorNeutralStroke1Hover: ['#c7c7c7', '#757575'],
  colorNeutralStroke1Pressed: ['#b3b3b3', '#6b6b6b'],
  colorNeutralStroke2: ['#e0e0e0', '#525252'],
  colorNeutralStroke3: ['#f0f0f0', '#3d3d3d'],
  colorNeutralStrokeAccessible: ['#616161', '#adadad'],
  colorNeutralStrokeDisabled: ['#e0e0e0', '#424242'],
  colorNeutralStrokeOnBrand: ['#ffffff', '#ffffff'],

  colorStrokeFocus1: ['#ffffff', '#000000'],
  colorStrokeFocus2: ['#000000', '#ffffff'],

  colorBrandBackground: ['#0f6cbd', '#115ea3'],
  colorBrandBackgroundHover: ['#115ea3', '#0f6cbd'],
  colorBrandBackgroundPressed: ['#0c3b5e', '#0c3b5e'],
  colorBrandBackgroundSelected: ['#0c3b5e', '#0c3b5e'],
  colorBrandBackground2: ['#ebf3fc', '#082338'],
  colorBrandForeground1: ['#0f6cbd', '#479ef5'],
  colorBrandForeground2: ['#115ea3', '#62abf5'],
  colorBrandForegroundLink: ['#115ea3', '#479ef5'],
  colorBrandStroke1: ['#0f6cbd', '#479ef5'],
  colorBrandStroke2: ['#b4d6fa', '#004377'],
  colorCompoundBrandStroke: ['#0f6cbd', '#479ef5'],

  colorStatusSuccessBackground1: ['#f1faf1', '#052505'],
  colorStatusSuccessBackground3: ['#107c10', '#54b054'],
  colorStatusSuccessForeground1: ['#0e700e', '#54b054'],
  colorStatusDangerBackground1: ['#fdf3f4', '#3b0509'],
  colorStatusDangerBackground3: ['#c50f1f', '#dc626d'],
  colorStatusDangerForeground1: ['#b10e1c', '#dc626d'],
  colorStatusWarningBackground1: ['#fff9f5', '#4a1e04'],
  colorStatusWarningBackground3: ['#f7630c', '#f7630c'],
  colorStatusWarningForeground1: ['#bc4b09', '#f98845'],

  shadow2: ['0 0 2px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.14)', '0 0 2px rgba(0,0,0,.24), 0 1px 2px rgba(0,0,0,.28)'],
  shadow4: ['0 0 2px rgba(0,0,0,.12), 0 2px 4px rgba(0,0,0,.14)', '0 0 2px rgba(0,0,0,.24), 0 2px 4px rgba(0,0,0,.28)'],
  shadow8: ['0 0 2px rgba(0,0,0,.12), 0 4px 8px rgba(0,0,0,.14)', '0 0 2px rgba(0,0,0,.24), 0 4px 8px rgba(0,0,0,.28)'],
  shadow16: ['0 0 2px rgba(0,0,0,.12), 0 8px 16px rgba(0,0,0,.14)', '0 0 2px rgba(0,0,0,.24), 0 8px 16px rgba(0,0,0,.28)'],
  shadow28: ['0 0 8px rgba(0,0,0,.12), 0 14px 28px rgba(0,0,0,.14)', '0 0 8px rgba(0,0,0,.24), 0 14px 28px rgba(0,0,0,.28)'],
  shadow64: ['0 0 8px rgba(0,0,0,.12), 0 32px 64px rgba(0,0,0,.14)', '0 0 8px rgba(0,0,0,.24), 0 32px 64px rgba(0,0,0,.28)'],
};

/** 不随主题变化的 */
const fixed = {
  fontFamilyBase:
    "'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, 'Microsoft YaHei UI', 'Microsoft YaHei', Roboto, 'Helvetica Neue', sans-serif",
  fontFamilyMonospace: "Consolas, 'Courier New', ui-monospace, monospace",

  fontSizeBase100: '10px',
  fontSizeBase200: '12px',
  fontSizeBase300: '14px',
  fontSizeBase400: '16px',
  fontSizeBase500: '20px',
  fontSizeBase600: '24px',
  fontSizeBase700: '28px',
  fontSizeBase800: '32px',

  lineHeightBase100: '14px',
  lineHeightBase200: '16px',
  lineHeightBase300: '20px',
  lineHeightBase400: '22px',
  lineHeightBase500: '28px',
  lineHeightBase600: '32px',
  lineHeightBase700: '36px',
  lineHeightBase800: '40px',

  fontWeightRegular: '400',
  fontWeightMedium: '500',
  fontWeightSemibold: '600',
  fontWeightBold: '700',

  spacingHorizontalNone: '0',
  spacingHorizontalXS: '2px',
  spacingHorizontalSNudge: '3px',
  spacingHorizontalS: '4px',
  spacingHorizontalMNudge: '6px',
  spacingHorizontalM: '8px',
  spacingHorizontalL: '10px',
  spacingHorizontalXL: '12px',
  spacingHorizontalXXL: '16px',
  spacingHorizontalXXXL: '20px',

  spacingVerticalNone: '0',
  spacingVerticalXS: '2px',
  spacingVerticalSNudge: '3px',
  spacingVerticalS: '4px',
  spacingVerticalMNudge: '6px',
  spacingVerticalM: '8px',
  spacingVerticalL: '10px',
  spacingVerticalXL: '12px',
  spacingVerticalXXL: '16px',
  spacingVerticalXXXL: '20px',

  borderRadiusNone: '0',
  borderRadiusSmall: '2px',
  borderRadiusMedium: '4px',
  borderRadiusLarge: '6px',
  borderRadiusXLarge: '8px',
  borderRadiusCircular: '10000px',

  strokeWidthThin: '1px',
  strokeWidthMedium: '2px',
  strokeWidthThick: '4px',

  durationUltraFast: '50ms',
  durationFaster: '100ms',
  durationFast: '150ms',
  durationNormal: '200ms',
  durationSlow: '300ms',
  durationSlower: '500ms',
  durationUltraSlow: '800ms',

  curveAccelerateMax: 'cubic-bezier(0.9, 0.1, 1, 0.2)',
  curveAccelerateMid: 'cubic-bezier(1, 0, 1, 1)',
  curveAccelerateMin: 'cubic-bezier(0.8, 0, 0.78, 1)',
  curveDecelerateMax: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
  curveDecelerateMid: 'cubic-bezier(0, 0, 0, 1)',
  curveDecelerateMin: 'cubic-bezier(0.33, 0, 0.1, 1)',
  curveEasyEase: 'cubic-bezier(0.33, 0, 0.67, 1)',
  curveEasyEaseMax: 'cubic-bezier(0.8, 0, 0.2, 1)',
  curveLinear: 'cubic-bezier(0, 0, 1, 1)',
};

const decl = (name, value) => `  --${name}: ${value};`;

const buildBlock = (picker, key) => {
  const body = [];
  for (const [name, pair] of Object.entries(themed)) body.push(decl(name, pair[key]));
  return `${picker} {\n${body.join('\n')}\n}`;
};

const lightBody = [
  ...Object.entries(themed).map(([name, pair]) => decl(name, pair[0])),
  ...Object.entries(fixed).map(([name, value]) => decl(name, value)),
];

const header = `/* ------------------------------------------------------------------
 * tokens.css —— 生成物，手改无效。
 * 用法：node scripts/gen-tokens.mjs
 * 来源：官方 Fluent 2 (web) token，变量名保持官方驼峰。
 * 换肤 = 换一份本文件，TS 一行不用动。
 * ------------------------------------------------------------------ */`;

const css = [
  header,
  '',
  `:root {\n${lightBody.join('\n')}\n}`,
  '',
  buildBlock("[data-theme='dark']", 1),
  '',
  `@media (prefers-color-scheme: dark) {\n${buildBlock(':root:not([data-theme=\'light\'])', 1)}\n}`,
  '',
].join('\n');

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, css, 'utf8');
console.log(`tokens.css 已生成：${outFile}（${Object.keys(themed).length} 个主题变量 + ${Object.keys(fixed).length} 个固定变量）`);
