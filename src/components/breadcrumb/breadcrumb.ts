// 面包屑。href 给了就是链接，没给就是按钮，current 那个不响应点击。

export interface FBreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
  disabled?: boolean;
  icon?: Node | null;
}

export interface FBreadcrumbOptions {
  items: FBreadcrumbItem[];
  ariaLabel?: string;
}

export interface FBreadcrumbHandle {
  element: HTMLElement;
  update(patch: Partial<FBreadcrumbOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const chevron = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 8 8');
  svg.setAttribute('width', '8');
  svg.setAttribute('height', '8');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M2 1l3 3-3 3z');
  svg.append(path);
  return svg;
};

export function FBreadcrumb(initial: FBreadcrumbOptions): FBreadcrumbHandle {
  const element = document.createElement('nav');
  element.className = 'fc-breadcrumb';

  let state: FBreadcrumbOptions = { ...initial };

  const apply = (patch: Partial<FBreadcrumbOptions>) => {
    state = { ...state, ...patch };

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.setAttribute('aria-label', '面包屑');

    element.replaceChildren();
    state.items.forEach((item, index) => {
      const tag = item.href ? 'a' : 'button';
      const node = document.createElement(tag) as HTMLAnchorElement | HTMLButtonElement;
      node.className = 'fc-breadcrumb__item';
      node.dataset.current = item.current ? 'true' : 'false';

      if (node instanceof HTMLAnchorElement) {
        node.href = item.href ?? '#';
        if (item.current) node.setAttribute('aria-current', 'page');
      } else {
        node.type = 'button';
        if (item.current) node.setAttribute('aria-current', 'page');
      }

      if (item.disabled || item.current) {
        node.setAttribute('aria-disabled', 'true');
        if (node instanceof HTMLButtonElement) node.disabled = true;
        if (node instanceof HTMLAnchorElement) {
          node.addEventListener('click', (event) => {
            if (item.current || item.disabled) event.preventDefault();
          });
        }
      }

      if (item.icon) {
        const icon = document.createElement('span');
        icon.className = 'fc-breadcrumb__icon';
        icon.append(item.icon);
        node.append(icon);
      }

      const label = document.createElement('span');
      label.className = 'fc-breadcrumb__label';
      label.textContent = item.label;
      node.append(label);

      if (index > 0) {
        const divider = document.createElement('span');
        divider.className = 'fc-breadcrumb__divider';
        divider.setAttribute('aria-hidden', 'true');
        divider.append(chevron());
        element.append(divider);
      }

      element.append(node);
    });
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
