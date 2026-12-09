// 下拉（select）。开合是纯 UI 状态，选中值只在 update({ value }) 时变。
// 事件：change { value }、open-change { open }。

export interface FDropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FDropdownOptions {
  options: FDropdownOption[];
  value?: string;
  placeholder?: string;
  size?: 'small' | 'medium';
  disabled?: boolean;
  ariaLabel?: string;
}

export interface FDropdownHandle {
  element: HTMLElement;
  update(patch: Partial<FDropdownOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
  close(): void;
}

function chevronIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M3.3 5.7a1 1 0 0 1 1.4 0L8 8.9l3.3-3.2a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z');
  svg.append(path);
  return svg;
}

function checkIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M13.4 4.3a1 1 0 0 1 .3 1.4l-6 7a1 1 0 0 1-1.5 0l-3-3.4a1 1 0 0 1 1.5-1.4l2.2 2.6l5.3-6.2a1 1 0 0 1 1.4-.1z');
  svg.append(path);
  return svg;
}

export function FDropdown(initial: FDropdownOptions): FDropdownHandle {
  const element = document.createElement('div');
  element.className = 'fc-dropdown';
  element.dataset.open = 'false';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'fc-dropdown__trigger fc-focusable';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const valueEl = document.createElement('span');
  valueEl.className = 'fc-dropdown__value';
  const chevron = document.createElement('span');
  chevron.className = 'fc-dropdown__chevron';
  chevron.append(chevronIcon());
  trigger.append(valueEl, chevron);

  const list = document.createElement('ul');
  list.className = 'fc-dropdown__list';
  list.setAttribute('role', 'listbox');

  element.append(trigger, list);

  let state: FDropdownOptions & Required<Pick<FDropdownOptions, 'size' | 'disabled'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    disabled: initial.disabled ?? false,
  };
  let open = false;

  const renderList = () => {
    list.replaceChildren();
    for (const option of state.options) {
      const item = document.createElement('li');
      item.className = 'fc-dropdown__option';
      item.setAttribute('role', 'option');
      item.dataset.value = option.value;
      item.dataset.selected = option.value === state.value ? 'true' : 'false';
      item.dataset.disabled = option.disabled ? 'true' : 'false';
      item.setAttribute('aria-selected', option.value === state.value ? 'true' : 'false');

      const check = checkIcon();
      check.classList.add('fc-dropdown__check');
      if (option.value !== state.value) check.dataset.empty = 'true';

      const label = document.createElement('span');
      label.className = 'fc-dropdown__label';
      label.textContent = option.label;

      item.append(check, label);
      item.addEventListener('click', () => {
        if (option.disabled) return;
        setOpen(false);
        element.dispatchEvent(
          new CustomEvent('change', { detail: { value: option.value }, bubbles: true }),
        );
      });
      list.append(item);
    }
  };

  const setOpen = (next: boolean) => {
    if (open === next) return;
    open = next;
    element.dataset.open = open ? 'true' : 'false';
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    element.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));
  };

  const syncValue = () => {
    const selected = state.options.find((o) => o.value === state.value);
    valueEl.textContent = selected ? selected.label : state.placeholder ?? '';
    valueEl.dataset.placeholder = selected ? 'false' : 'true';
  };

  const apply = (patch: Partial<FDropdownOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    trigger.disabled = !!state.disabled;
    if (state.ariaLabel) trigger.setAttribute('aria-label', state.ariaLabel);
    else trigger.removeAttribute('aria-label');
    syncValue();
    renderList();
  };

  trigger.addEventListener('click', () => {
    if (state.disabled) return;
    setOpen(!open);
  });

  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  });

  // 点外面 / Esc 关掉。监听只在打开时挂，关了立刻摘。
  const onDocPointerDown = (event: PointerEvent) => {
    if (!element.contains(event.target as Node)) setOpen(false);
  };
  const onDocKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false);
  };
  const watchOutside = () => {
    document.addEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('keydown', onDocKeyDown);
  };
  const unwatchOutside = () => {
    document.removeEventListener('pointerdown', onDocPointerDown);
    document.removeEventListener('keydown', onDocKeyDown);
  };
  element.addEventListener('open-change', (event) => {
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    if (detail.open) watchOutside();
    else unwatchOutside();
  });

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => trigger.focus(),
    close: () => setOpen(false),
  };
}
