// 手风琴。对照官方 react-accordion 的规则：
// - 默认单开（multiple=false），开着一项时再点它、且 collapsible=false 的，点不动；
// - 点另一项就换开；
// - 展开态仍由 items[].expanded 决定，点击时先本地亮起、再抛 toggle{id, expanded, openItems}。

import { h } from '../../core/dom';
import { icon } from '../../core/icon';

export type FAccordionSize = 'small' | 'medium' | 'large' | 'extra-large';
export type FAccordionExpandIconPosition = 'start' | 'end';

export interface FAccordionItem {
  id: string;
  title: string;
  content: Node | Node[];
  disabled?: boolean;
  expanded?: boolean;
}

export interface FAccordionOptions {
  items: FAccordionItem[];
  size?: FAccordionSize;
  /** 允许同时展开多项，默认 false */
  multiple?: boolean;
  /** 允许把最后一项也收起来，默认 false */
  collapsible?: boolean;
  expandIconPosition?: FAccordionExpandIconPosition;
  ariaLabel?: string;
}

export interface FAccordionHandle {
  element: HTMLElement;
  update(patch: Partial<FAccordionOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const chevron = (): SVGSVGElement =>
  // 官方 ChevronRightRegular 20 的形状：闭合时朝右，展开时 rotate 90 朝下
  icon(
    'M7.47 3.47a1 1 0 0 1 1.42 0l6.02 6.02a1 1 0 0 1 0 1.42l-6.02 6.02a1 1 0 0 1-1.42-1.42L12.72 10 7.47 4.9a1 1 0 0 1 0-1.43z',
    20,
  );

export function FAccordion(initial: FAccordionOptions): FAccordionHandle {
  const element = h('div', 'fc-accordion');

  let state: FAccordionOptions & Required<Pick<FAccordionOptions, 'size' | 'multiple' | 'collapsible' | 'expandIconPosition'>> = {
    ...initial,
    items: initial.items ?? [],
    size: initial.size ?? 'medium',
    multiple: initial.multiple ?? false,
    collapsible: initial.collapsible ?? false,
    expandIconPosition: initial.expandIconPosition ?? 'start',
  };

  let openIds = state.items.filter((item) => item.expanded && !item.disabled).map((item) => item.id);
  let rows: [FAccordionItem, HTMLElement, HTMLButtonElement][] = [];

  const sync = () => {
    for (const [item, row, header] of rows) {
      const open = openIds.includes(item.id);
      row.dataset.expanded = open ? 'true' : 'false';
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  };

  const syncRoot = () => {
    element.dataset.size = state.size;
    element.dataset.expandIcon = state.expandIconPosition;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  const render = () => {
    element.replaceChildren();
    rows = [];
    syncRoot();

    for (const item of state.items) {
      const open = openIds.includes(item.id);
      const row = h('div', 'fc-accordion__item');
      row.dataset.expanded = open ? 'true' : 'false';
      row.dataset.id = item.id;

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'fc-accordion__header fc-focusable';
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.disabled = !!item.disabled;

      const chevronWrap = h('span', 'fc-accordion__chevron');
      chevronWrap.append(chevron());

      const title = h('span', 'fc-accordion__title');
      title.textContent = item.title;

      header.append(chevronWrap, title);

      const panel = h('div', 'fc-accordion__panel');
      panel.setAttribute('role', 'region');
      const inner = h('div', 'fc-accordion__panel-inner');
      const body = h('div', 'fc-accordion__panel-body');
      if (Array.isArray(item.content)) body.append(...item.content);
      else body.append(item.content);
      inner.append(body);
      panel.append(inner);

      header.addEventListener('click', () => {
        if (item.disabled) return;

        const wasOpen = openIds.includes(item.id);
        // 官方：不可收起时，唯一展开项不能再关
        if (wasOpen && !state.collapsible && openIds.length <= 1) return;

        if (wasOpen) {
          openIds = openIds.filter((id) => id !== item.id);
        } else if (state.multiple) {
          openIds = [...openIds, item.id];
        } else {
          openIds = [item.id];
        }

        // 只翻转已有节点的状态，保留 DOM 才能让高度和 chevron 过渡真正播出来
        sync();
        element.dispatchEvent(
          new CustomEvent('toggle', {
            detail: { id: item.id, expanded: !wasOpen, openItems: openIds.slice() },
            bubbles: true,
          }),
        );
      });

      row.append(header, panel);
      element.append(row);
      rows.push([item, row, header]);
    }
  };

  // 受控回灌 update({ items }) 时，只有 expanded 变化就原地同步，别整棵重建把过渡打断
  const canPatch = (): boolean =>
    rows.length === state.items.length &&
    state.items.every((item, index) => {
      const prev = rows[index][0];
      return prev.id === item.id && prev.title === item.title && prev.disabled === item.disabled && prev.content === item.content;
    });

  const apply = (patch: Partial<FAccordionOptions>) => {
    state = { ...state, ...patch };
    if ('items' in patch) {
      openIds = state.items.filter((item) => item.expanded && !item.disabled).map((item) => item.id);
      if (canPatch()) sync();
      else render();
    }
    syncRoot();
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
