// 列表 + 列表项。容器不含逻辑，条目只管自己的外观与选中态。
// 虚拟滚动、拖拽、多选一律不在这里做。

export interface FListItemOptions {
  primary: string;
  secondary?: string;
  icon?: Node | null;
  /** 尾部内容，比如徽标、快捷键 */
  end?: Node | null;
  selected?: boolean;
  disabled?: boolean;
  value?: string;
  role?: 'option' | 'menuitem' | 'listitem';
}

export interface FListItemHandle {
  element: HTMLElement;
  update(patch: Partial<FListItemOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

export interface FListOptions {
  size?: 'small' | 'medium';
  gap?: boolean;
  ariaLabel?: string;
  /** 可选中列表传 listbox，静态列表保持 list */
  role?: 'list' | 'listbox';
}

export interface FListHandle {
  element: HTMLElement;
  update(patch: Partial<FListOptions>): void;
}

export function FList(initial: FListOptions = {}): FListHandle {
  const element = document.createElement('div');
  element.className = 'fc-list';
  element.setAttribute('role', 'list');

  let state: Required<Pick<FListOptions, 'size' | 'gap' | 'role'>> & FListOptions = {
    size: 'medium',
    gap: false,
    role: 'list',
    ...initial,
  };

  const apply = (patch: Partial<FListOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.dataset.gap = state.gap ? 'true' : 'false';
    element.setAttribute('role', state.role);
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}

export function FListItem(initial: FListItemOptions): FListItemHandle {
  const element = document.createElement('div');
  element.className = 'fc-list-item';
  element.tabIndex = -1;

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-list-item__icon';

  const text = document.createElement('span');
  text.className = 'fc-list-item__text';
  const primary = document.createElement('span');
  primary.className = 'fc-list-item__primary';
  const secondary = document.createElement('span');
  secondary.className = 'fc-list-item__secondary';
  text.append(primary, secondary);

  const endSlot = document.createElement('span');
  endSlot.className = 'fc-list-item__end';

  element.append(iconSlot, text, endSlot);

  let state: FListItemOptions & Required<Pick<FListItemOptions, 'selected' | 'disabled' | 'role'>> = {
    ...initial,
    selected: initial.selected ?? false,
    disabled: initial.disabled ?? false,
    role: initial.role ?? 'listitem',
  };
  let icon: Node | null = null;
  let end: Node | null = null;

  const apply = (patch: Partial<FListItemOptions>) => {
    state = { ...state, ...patch };

    element.setAttribute('role', state.role);
    element.dataset.selected = state.selected ? 'true' : 'false';
    element.dataset.disabled = state.disabled ? 'true' : 'false';
    const selectable = state.role === 'option' || state.role === 'menuitem';
    if (selectable) element.setAttribute('aria-selected', state.selected ? 'true' : 'false');
    else element.removeAttribute('aria-selected');
    if (state.role === 'option') element.setAttribute('aria-disabled', state.disabled ? 'true' : 'false');
    else element.removeAttribute('aria-disabled');
    if (selectable) element.tabIndex = state.disabled ? -1 : 0;
    else element.removeAttribute('tabindex');

    primary.textContent = state.primary;
    secondary.textContent = state.secondary ?? '';
    secondary.hidden = !state.secondary;

    if (state.value !== undefined) element.dataset.value = state.value;

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
    if ('end' in patch && patch.end !== end) {
      endSlot.replaceChildren();
      if (patch.end) endSlot.append(patch.end);
      end = patch.end ?? null;
    }
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
