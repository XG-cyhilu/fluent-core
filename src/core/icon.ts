// 组件的图标都是「一个 path + currentColor」，样板统一在这里造，省得每个组件抄一遍。
// 只处理实心单路径图标；描边、多图元、带文字的需要在组件里自己画（见 persona）。

const SVG_NS = 'http://www.w3.org/2000/svg';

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
