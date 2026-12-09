// 手风琴。展开态由 items[].expanded 决定，点标题只抛 toggle{id, expanded}。
// 单开/多开是业务规则，这里不替你做。

export interface FAccordionItem {
  id: string;
  title: string;
  content: Node | Node[];
  disabled?: boolean;
  expanded?: boolean;
}

export interface FAccordionOptions {
  items: FAccordionItem[];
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
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M3 1l5 5-5 5z');
  svg.append(path);
  return svg;
};

export function FAccordion(initial: FAccordionOptions): FAccordionHandle {
  const element = document.createElement('div');
  element.className = 'fc-accordion';

  let state: FAccordionOptions = { ...initial, items: initial.items ?? [] };

  const render = () => {
    element.replaceChildren();

    for (const item of state.items) {
      const row = document.createElement('div');
      row.className = 'fc-accordion__item';
      row.dataset.expanded = item.expanded ? 'true' : 'false';
      row.dataset.id = item.id;

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'fc-accordion__header';
      header.setAttribute('aria-expanded', item.expanded ? 'true' : 'false');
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
      const inner = document.createElement('div');
      inner.className = 'fc-accordion__panel-inner';
      if (Array.isArray(item.content)) inner.append(...item.content);
      else inner.append(item.content);
      panel.append(inner);

      header.addEventListener('click', () => {
        if (item.disabled) return;
        element.dispatchEvent(
          new CustomEvent('toggle', {
            detail: { id: item.id, expanded: !item.expanded },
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
    const needsRender = 'items' in patch || 'ariaLabel' in patch;
    state = { ...state, ...patch };
    if (!needsRender) return;

    if ('ariaLabel' in patch && !('items' in patch)) {
      if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
      else element.removeAttribute('aria-label');
      return;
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
