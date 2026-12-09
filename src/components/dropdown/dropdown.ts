// 下拉（select）。开合是纯 UI 状态，选中值只在 update({ value }) 时变。
// 事件：change { value }、open-change { open }。
// 键盘：ArrowDown 打开，Up/Down/Home/End 移动，Enter/Space 选中，Esc 关闭回 trigger。

import { fLabel } from '../../core/labels';
import { createTypeahead } from '../../core/typeahead';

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

let dropdownSeq = 0;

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
  const seq = ++dropdownSeq;
  const element = document.createElement('div');
  element.className = 'fc-dropdown';
  element.dataset.open = 'false';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = `fc-dropdown-${seq}-trigger`;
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
  list.id = `fc-dropdown-${seq}-list`;
  list.className = 'fc-dropdown__list';
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  list.setAttribute('aria-labelledby', trigger.id);
  trigger.setAttribute('aria-controls', list.id);

  element.append(trigger, list);

  let state: FDropdownOptions & Required<Pick<FDropdownOptions, 'size' | 'disabled'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    disabled: initial.disabled ?? false,
  };
  let open = false;
  let activeIndex = -1;

  const optionEls = () => Array.from(list.querySelectorAll<HTMLElement>('.fc-dropdown__option'));
  const enabledIndexes = () =>
    optionEls()
      .map((el, index) => ({ el, index }))
      .filter(({ el }) => el.dataset.disabled !== 'true')
      .map(({ index }) => index);

  const setActive = (index: number) => {
    const items = optionEls();
    if (!items.length) {
      activeIndex = -1;
      list.removeAttribute('aria-activedescendant');
      return;
    }
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    activeIndex = clamped;
    items.forEach((item, i) => {
      item.dataset.active = i === clamped ? 'true' : 'false';
    });
    const active = items[clamped];
    if (active.id) list.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  };

  const typeahead = createTypeahead(
    () => enabledIndexes().map((index) => ({ index, label: state.options[index]?.label ?? '' })),
    (item) => item.label,
    (item) => setActive(item.index),
    () => activeIndex,
  );

  const renderList = () => {
    list.replaceChildren();
    state.options.forEach((option, index) => {
      const item = document.createElement('li');
      item.className = 'fc-dropdown__option';
      item.id = `fc-dropdown-${seq}-option-${index}`;
      item.setAttribute('role', 'option');
      item.dataset.value = option.value;
      item.dataset.selected = option.value === state.value ? 'true' : 'false';
      item.dataset.disabled = option.disabled ? 'true' : 'false';
      item.setAttribute('aria-selected', option.value === state.value ? 'true' : 'false');
      item.setAttribute('aria-disabled', option.disabled ? 'true' : 'false');

      const check = checkIcon();
      check.classList.add('fc-dropdown__check');
      if (option.value !== state.value) check.dataset.empty = 'true';

      const label = document.createElement('span');
      label.className = 'fc-dropdown__label';
      label.textContent = option.label;

      item.append(check, label);
      item.addEventListener('click', () => {
        if (option.disabled) return;
        activeIndex = index;
        setOpen(false);
        element.dispatchEvent(
          new CustomEvent('change', { detail: { value: option.value }, bubbles: true }),
        );
      });
      list.append(item);
    });
    activeIndex = -1;
    list.removeAttribute('aria-activedescendant');
  };

  const setOpen = (next: boolean) => {
    if (open === next) return;
    open = next;
    element.dataset.open = open ? 'true' : 'false';
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const selectedIndex = state.options.findIndex((o) => o.value === state.value && !o.disabled);
      const firstEnabled = enabledIndexes()[0] ?? 0;
      setActive(selectedIndex >= 0 ? selectedIndex : firstEnabled);
      list.focus({ preventScroll: true });
    } else {
      list.removeAttribute('aria-activedescendant');
      activeIndex = -1;
    }
    element.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));
  };

  const choose = (index: number) => {
    const option = state.options[index];
    if (!option || option.disabled) return;
    setOpen(false);
    trigger.focus();
    element.dispatchEvent(
      new CustomEvent('change', { detail: { value: option.value }, bubbles: true }),
    );
  };

  const move = (delta: number) => {
    const enabled = enabledIndexes();
    if (!enabled.length) return;
    const current = enabled.includes(activeIndex) ? activeIndex : enabled[0];
    const pos = enabled.indexOf(current);
    const next = enabled[(pos + delta + enabled.length) % enabled.length];
    setActive(next);
  };

  const syncValue = () => {
    const selected = state.options.find((o) => o.value === state.value);
    valueEl.textContent = selected ? selected.label : state.placeholder ?? '';
    valueEl.dataset.placeholder = selected ? 'false' : 'true';
    trigger.title = selected ? selected.label : state.placeholder ?? '';
  };

  const apply = (patch: Partial<FDropdownOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    trigger.disabled = !!state.disabled;
    trigger.setAttribute('aria-disabled', state.disabled ? 'true' : 'false');
    const label = fLabel('dropdown', state.ariaLabel);
    trigger.setAttribute('aria-label', label);
    syncValue();
    renderList();
    if (open) {
      const selectedIndex = state.options.findIndex((o) => o.value === state.value && !o.disabled);
      setActive(selectedIndex >= 0 ? selectedIndex : enabledIndexes()[0] ?? 0);
    }
  };

  trigger.addEventListener('click', () => {
    if (state.disabled) return;
    setOpen(!open);
  });

  trigger.addEventListener('keydown', (event) => {
    if (state.disabled) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      if (!open) {
        event.preventDefault();
        setOpen(true);
        if (event.key === 'ArrowUp') {
          const enabled = enabledIndexes();
          if (enabled.length) setActive(enabled[enabled.length - 1]);
        }
      }
    }
  });

  list.addEventListener('keydown', (event) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        if (enabledIndexes().length) setActive(enabledIndexes()[0]);
        break;
      case 'End': {
        event.preventDefault();
        const enabled = enabledIndexes();
        if (enabled.length) setActive(enabled[enabled.length - 1]);
        break;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        choose(activeIndex);
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          setOpen(false);
          trigger.focus();
        }
        break;
      case 'Tab':
        if (open) setOpen(false);
        break;
      default:
        if (!event.altKey && !event.ctrlKey && !event.metaKey && typeahead(event.key)) {
          event.preventDefault();
        }
        break;
    }
  });

  // 点外面 / Esc 关掉。监听只在打开时挂，关了立刻摘。
  const onDocPointerDown = (event: PointerEvent) => {
    if (!element.contains(event.target as Node)) setOpen(false);
  };
  const onDocKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      trigger.focus();
    }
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
