// 输入框：input / textarea / search 三种皮，一个工厂。
// 值永远由 update() 灌，输入事件原样冒泡（input / change）。

export type FluentSize = 'small' | 'medium' | 'large';
export type FTextFieldVariant = 'input' | 'textarea' | 'search';

export interface FTextFieldOptions {
  value?: string;
  placeholder?: string;
  variant?: FTextFieldVariant;
  size?: FluentSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** input 的 type，textarea 忽略 */
  type?: 'text' | 'email' | 'password' | 'number' | 'url' | 'tel';
  /** textarea 行数 */
  rows?: number;
  /** 前置图标（搜索框一般给放大镜） */
  icon?: Node | null;
  validation?: 'none' | 'error' | 'warning' | 'success';
  name?: string;
  ariaLabel?: string;
}

export interface FTextFieldHandle {
  element: HTMLElement;
  control: HTMLInputElement | HTMLTextAreaElement;
  update(patch: Partial<FTextFieldOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

function createControl(
  variant: FTextFieldVariant,
  type: FTextFieldOptions['type'],
): HTMLInputElement | HTMLTextAreaElement {
  if (variant === 'textarea') {
    const area = document.createElement('textarea');
    area.className = 'fc-textfield__control';
    return area;
  }
  const input = document.createElement('input');
  input.className = 'fc-textfield__control';
  input.type = variant === 'search' ? 'search' : type ?? 'text';
  return input;
}

export function FTextField(initial: FTextFieldOptions = {}): FTextFieldHandle {
  const element = document.createElement('div');
  element.className = 'fc-textfield';

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-textfield__icon';

  let state: Required<
    Pick<FTextFieldOptions, 'variant' | 'size' | 'disabled' | 'readOnly' | 'required' | 'validation'>
  > &
    FTextFieldOptions = {
    variant: 'input',
    size: 'medium',
    disabled: false,
    readOnly: false,
    required: false,
    validation: 'none',
    ...initial,
  };

  let control = createControl(state.variant, state.type);
  element.append(iconSlot, control);

  let icon: Node | null = null;

  const applyControl = () => {
    element.dataset.variant = state.variant;
    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';
    element.dataset.validation = state.validation;

    control.disabled = !!state.disabled;
    control.readOnly = !!state.readOnly;
    control.required = !!state.required;
    control.value = state.value ?? '';
    if (state.placeholder !== undefined) control.placeholder = state.placeholder;
    if (state.name) control.name = state.name;
    else control.removeAttribute('name');
    if (state.ariaLabel) control.setAttribute('aria-label', state.ariaLabel);
    else control.removeAttribute('aria-label');

    if (control instanceof HTMLInputElement) {
      control.type = state.variant === 'search' ? 'search' : state.type ?? 'text';
    }
    if (control instanceof HTMLTextAreaElement) {
      control.rows = state.rows ?? 3;
    }
  };

  const apply = (patch: Partial<FTextFieldOptions>) => {
    const prevVariant = state.variant;
    state = { ...state, ...patch };

    if (state.variant !== prevVariant) {
      control.remove();
      control = createControl(state.variant, state.type);
      element.append(control);
    }

    applyControl();

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
  };

  apply(initial);

  return {
    element,
    get control() {
      return control;
    },
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => control.focus(),
  };
}
