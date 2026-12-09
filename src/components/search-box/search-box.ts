// 搜索框。回车抛 search，点清空抛 clear；输入过程走原生 input，不节流不防抖。
// 比 text-field 的 search 变体多两件事：清空按钮、显式的 search 事件。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FSearchBoxOptions {
  value?: string;
  placeholder?: string;
  size?: FluentSize;
  disabled?: boolean;
  ariaLabel?: string;
  name?: string;
}

export interface FSearchBoxHandle {
  element: HTMLElement;
  control: HTMLInputElement;
  update(patch: Partial<FSearchBoxOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

const searchGlyph = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M7 1.5a5.5 5.5 0 0 1 4.4 8.8l3 3a1 1 0 1 1-1.5 1.4l-3-3A5.5 5.5 0 1 1 7 1.5zm0 2a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z',
  );
  svg.append(path);
  return svg;
};

const clearGlyph = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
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

export function FSearchBox(initial: FSearchBoxOptions = {}): FSearchBoxHandle {
  const element = document.createElement('div');
  element.className = 'fc-search-box';

  const icon = document.createElement('span');
  icon.className = 'fc-search-box__icon';
  icon.append(searchGlyph());

  const control = document.createElement('input');
  control.type = 'search';
  control.className = 'fc-search-box__control';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'fc-search-box__clear';
  clearBtn.setAttribute('aria-label', '清空搜索');
  clearBtn.append(clearGlyph());

  element.append(icon, control, clearBtn);

  let state: Required<Pick<FSearchBoxOptions, 'value' | 'size' | 'disabled'>> & FSearchBoxOptions = {
    value: '',
    size: 'medium',
    disabled: false,
    ...initial,
  };

  const syncFilled = () => {
    element.dataset.filled = state.value ? 'true' : 'false';
  };

  const apply = (patch: Partial<FSearchBoxOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';
    control.disabled = !!state.disabled;
    if (state.value !== undefined) control.value = state.value;
    if (state.placeholder !== undefined) control.placeholder = state.placeholder;
    if (state.name) control.name = state.name;
    else control.removeAttribute('name');
    if (state.ariaLabel) control.setAttribute('aria-label', state.ariaLabel);
    else control.setAttribute('aria-label', '搜索');
    syncFilled();
  };

  control.addEventListener('input', () => {
    state = { ...state, value: control.value };
    syncFilled();
  });

  control.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      element.dispatchEvent(new CustomEvent('search', { detail: { value: control.value }, bubbles: true }));
    }
  });

  clearBtn.addEventListener('click', () => {
    apply({ value: '' });
    element.dispatchEvent(new CustomEvent('clear', { detail: { value: '' }, bubbles: true }));
    control.focus();
  });

  apply(initial);

  return {
    element,
    control,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => control.focus(),
  };
}
