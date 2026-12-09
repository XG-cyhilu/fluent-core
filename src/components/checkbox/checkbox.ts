// 复选框。原生 input 藏在里面（键盘、读屏都正常），视觉是自绘盒子。
// 受控：勾/不勾由 checked 决定，点击只抛 change。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FCheckboxOptions {
  checked?: boolean;
  indeterminate?: boolean;
  label?: string;
  /** 官方只有 medium / large 两档 */
  size?: Extract<FluentSize, 'medium' | 'large'>;
  disabled?: boolean;
  value?: string;
  name?: string;
}

export interface FCheckboxHandle {
  element: HTMLElement;
  input: HTMLInputElement;
  update(patch: Partial<FCheckboxOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

export function FCheckbox(initial: FCheckboxOptions = {}): FCheckboxHandle {
  const element = document.createElement('label');
  element.className = 'fc-checkbox';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'fc-checkbox__input';

  const box = document.createElement('span');
  box.className = 'fc-checkbox__box';
  box.setAttribute('aria-hidden', 'true');

  const labelEl = document.createElement('span');
  labelEl.className = 'fc-checkbox__label';

  element.append(input, box, labelEl);

  let state: Required<Pick<FCheckboxOptions, 'checked' | 'indeterminate' | 'size' | 'disabled'>> &
    FCheckboxOptions = {
    checked: false,
    indeterminate: false,
    size: 'medium',
    disabled: false,
    ...initial,
  };

  const apply = (patch: Partial<FCheckboxOptions>) => {
    state = { ...state, ...patch };

    element.dataset.checked = state.checked ? 'true' : 'false';
    element.dataset.indeterminate = state.indeterminate ? 'true' : 'false';
    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';

    input.checked = !!state.checked;
    input.disabled = !!state.disabled;
    input.indeterminate = !!state.indeterminate;
    input.setAttribute('aria-checked', state.indeterminate ? 'mixed' : state.checked ? 'true' : 'false');
    if (state.name) input.name = state.name;
    else input.removeAttribute('name');
    if (state.value !== undefined) input.value = state.value;

    labelEl.textContent = state.label ?? '';
    labelEl.hidden = !state.label;
  };

  // input 自己翻 checked 后把状态同步过来；原生 change 事件本来就会冒泡出去，
  // 这里不再补发，避免自己监听自己造成递归。
  input.addEventListener('change', () => {
    apply({ checked: input.checked, indeterminate: false });
  });

  apply(initial);

  return {
    element,
    input,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => input.focus(),
  };
}
