// 手风琴。对照官方 react-accordion 的规则：
// - 默认单开（multiple=false），开着一项时再点它、且 collapsible=false 的，点不动；
// - 点另一项就换开；
// - 展开态仍由 items[].expanded 决定，点击时先本地亮起、再抛 toggle{id, expanded, openItems}。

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

const chevron = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  // 官方 ChevronRightRegular 20 的形状：闭合时朝右，展开时 rotate 90 朝下
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M7.47 3.47a1 1 0 0 1 1.42 0l6.02 6.02a1 1 0 0 1 0 1.42l-6.02 6.02a1 1 0 0 1-1.42-1.42L12.72 10 7.47 4.9a1 1 0 0 1 0-1.43z',
  );
  svg.append(path);
  return svg;
};

export function FAccordion(initial: FAccordionOptions): FAccordionHandle {
  const element = document.createElement('div');
  element.className = 'fc-accordion';

  let state: FAccordionOptions & Required<Pick<FAccordionOptions, 'size' | 'multiple' | 'collapsible' | 'expandIconPosition'>> = {
    ...initial,
    items: initial.items ?? [],
    size: initial.size ?? 'medium',
    multiple: initial.multiple ?? false,
    collapsible: initial.collapsible ?? false,
    expandIconPosition: initial.expandIconPosition ?? 'start',
  };

  let openIds = state.items.filter((item) => item.expanded && !item.disabled).map((item) => item.id);

  const render = () => {
    element.replaceChildren();
    element.dataset.size = state.size;
    element.dataset.expandIcon = state.expandIconPosition;

    for (const item of state.items) {
      const open = openIds.includes(item.id);
      const row = document.createElement('div');
      row.className = 'fc-accordion__item';
      row.dataset.expanded = open ? 'true' : 'false';
      row.dataset.id = item.id;

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'fc-accordion__header fc-focusable';
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.disabled = !!item.disabled;

      const chevronWrap = document.createElement('span');
      chevronWrap.className = 'fc-accordion__chevron';
      chevronWrap.append(chevron());

      const title = document.createElement('span');
      title.className = 'fc-accordion__title';
      title.textContent = item.title;

      header.append(chevronWrap, title);

      const panel = document.createElement('div');
      panel.className = 'fc-accordion__panel';
      panel.setAttribute('role', 'region');
      const inner = document.createElement('div');
      inner.className = 'fc-accordion__panel-inner';
      if (Array.isArray(item.content)) inner.append(...item.content);
      else inner.append(item.content);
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

        render();
        element.dispatchEvent(
          new CustomEvent('toggle', {
            detail: { id: item.id, expanded: !wasOpen, openItems: openIds.slice() },
            bubbles: true,
          }),
        );
      });

      row.append(header, panel);
      element.append(row);
    }

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  const apply = (patch: Partial<FAccordionOptions>) => {
    state = { ...state, ...patch };
    if ('items' in patch) {
      openIds = state.items.filter((item) => item.expanded && !item.disabled).map((item) => item.id);
    }
    render();
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
