// 组件的图标都是「一个 path + currentColor」，样板统一在这里造，省得每个组件抄一遍。
// 只处理实心单路径图标；描边、多图元、带文字的需要在组件里自己画（见 persona）。

const SVG_NS = 'http://www.w3.org/2000/svg';

/** 多个组件共用的路径，放这里只存一份，别在每个组件里各抄一遍。 */
export const glyph = {
  close:
    'M2.4 2.4a.9.9 0 0 1 1.3 0L6 4.7l2.3-2.3a.9.9 0 1 1 1.3 1.3L7.3 6l2.3 2.3a.9.9 0 1 1-1.3 1.3L6 7.3l-2.3 2.3a.9.9 0 1 1-1.3-1.3L4.7 6 2.4 3.7a.9.9 0 0 1 0-1.3z',
  prev: 'M8 1l-5 5 5 5z',
  next: 'M4 1l5 5-5 5z',
} as const;

/** 生成图标：size 是显示尺寸，box 是 viewBox 边长（路径坐标系），默认同 size。 */
export function icon(pathData: string, size = 16, box = size): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${box} ${box}`);
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathData);
  svg.append(path);
  return svg;
}
