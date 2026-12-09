// 标签。可关、可选中；选中态只抛 change，真实过滤条件在外面。

export type FTagAppearance = 'secondary' | 'primary' | 'outline';

export interface FTagOptions {
  text: string;
  appearance?: FTagAppearance;
  dismissible?: boolean;
  /** 传了就是可选中标签 */
  selected?: boolean;
  icon?: Node | null;
}

export interface FTagHandle {
  element: HTMLElement;
  update(patch: Partial<FTagOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const closeGlyph = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '10');
  svg.setAttribute('height', '10');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M2.4 2.4a.9.9 0 0 1 1.3 0L6 4.7l2.3-2.3a.9.9 0 1 1 1.3 1.3L7.3 6l2.3 2.3a.9.9 0 1 1-1.3 1.3L6 7.3l-2.3 2.3a.9.9 0 1 1-1.3-1.3L4.7 6 2.4 3.7a.9.9 0 0 1 0-1.3z',
  );
  svg.append(path);
  return svg;
};

export function FTag(initial: FTagOptions): FTagHandle {
  const element = document.createElement('span');
  element.className = 'fc-tag';

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-tag__icon';
  const label = document.createElement('span');
  label.className = 'fc-tag__label';
  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'fc-tag__dismiss';
  dismissBtn.setAttribute('aria-label', '移除标签');
  dismissBtn.append(closeGlyph());

  element.append(iconSlot, label, dismissBtn);

  let state: FTagOptions & Required<Pick<FTagOptions, 'appearance' | 'dismissible'>> = {
    ...initial,
    appearance: initial.appearance ?? 'secondary',
    dismissible: initial.dismissible ?? false,
  };
  let icon: Node | null = null;

  const apply = (patch: Partial<FTagOptions>) => {
    state = { ...state, ...patch };

    element.dataset.appearance = state.appearance;
    element.dataset.dismissible = state.dismissible ? 'true' : 'false';
    const interactive = state.selected !== undefined;
    element.dataset.interactive = interactive ? 'true' : 'false';
    if (interactive) {
      element.dataset.selected = state.selected ? 'true' : 'false';
      element.setAttribute('role', 'button');
      element.setAttribute('aria-pressed', state.selected ? 'true' : 'false');
      element.tabIndex = 0;
    } else {
      delete element.dataset.selected;
      element.removeAttribute('role');
      element.removeAttribute('aria-pressed');
      element.tabIndex = -1;
    }

    label.textContent = state.text;
    dismissBtn.hidden = !state.dismissible;

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
  };

  element.addEventListener('click', (event) => {
    if (event.target === dismissBtn) return;
    if (state.selected === undefined) return;
    element.dispatchEvent(
      new CustomEvent('change', { detail: { selected: !state.selected }, bubbles: true }),
    );
  });

  element.addEventListener('keydown', (event) => {
    if (state.selected === undefined) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    element.dispatchEvent(
      new CustomEvent('change', { detail: { selected: !state.selected }, bubbles: true }),
    );
  });

  dismissBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  });

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
