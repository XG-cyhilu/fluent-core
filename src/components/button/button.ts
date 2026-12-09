// 按钮。工厂返回 element + update，自身不存业务状态。

export type FluentSize = 'small' | 'medium' | 'large';
export type FButtonAppearance = 'primary' | 'secondary' | 'subtle' | 'outline' | 'transparent' | 'toggle';

export interface FButtonOptions {
  label?: string;
  appearance?: FButtonAppearance;
  size?: FluentSize;
  /** 前置图标，直接丢一个 <svg> 或 <img> 进来 */
  icon?: Node | null;
  /** 后置图标 */
  iconAfter?: Node | null;
  disabled?: boolean;
  /** 撑满父容器 */
  block?: boolean;
  /** 仅 toggle 外观有意义 */
  selected?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export interface FButtonHandle {
  element: HTMLButtonElement;
  update(patch: Partial<FButtonOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
  setDisabled(disabled: boolean): void;
}

function setIconSlot(slot: HTMLSpanElement, node: Node | null | undefined, current: Node | null): Node | null {
  if (node === current) return current;
  slot.replaceChildren();
  if (node) slot.append(node);
  slot.hidden = !node;
  return node ?? null;
}

export function FButton(initial: FButtonOptions = {}): FButtonHandle {
  const element = document.createElement('button');
  element.type = initial.type ?? 'button';
  element.className = 'fc-btn fc-control';

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-btn__icon';
  const labelEl = document.createElement('span');
  labelEl.className = 'fc-btn__label';
  const iconAfterSlot = document.createElement('span');
  iconAfterSlot.className = 'fc-btn__icon';
  element.append(iconSlot, labelEl, iconAfterSlot);

  let state: Required<Pick<FButtonOptions, 'appearance' | 'size' | 'disabled' | 'block' | 'selected'>> &
    FButtonOptions = {
    appearance: 'secondary',
    size: 'medium',
    disabled: false,
    block: false,
    selected: false,
    ...initial,
  };
  let icon: Node | null = null;
  let iconAfter: Node | null = null;

  const apply = (patch: Partial<FButtonOptions>) => {
    state = { ...state, ...patch };

    element.dataset.appearance = state.appearance;
    element.dataset.size = state.size;
    element.dataset.block = state.block ? 'true' : 'false';
    if (state.selected) element.dataset.selected = 'true';
    else delete element.dataset.selected;

    if (state.appearance === 'toggle') {
      element.setAttribute('aria-pressed', state.selected ? 'true' : 'false');
    } else {
      element.removeAttribute('aria-pressed');
    }

    element.disabled = state.disabled;
    if (state.label !== undefined) labelEl.textContent = state.label;
    if ('icon' in patch) icon = setIconSlot(iconSlot, patch.icon, icon);
    if ('iconAfter' in patch) iconAfter = setIconSlot(iconAfterSlot, patch.iconAfter, iconAfter);
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.focus(),
    setDisabled: (disabled) => apply({ disabled }),
  };
}
