// 单选组。原生 radio 保留（方向键、读屏都靠它），选中值由 value 决定。
// 不自己发请求、不存业务状态：点了就抛 change，外面按 value 回灌。

export interface FRadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FRadioGroupOptions {
  options: FRadioOption[];
  value?: string;
  name?: string;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  ariaLabel?: string;
}

export interface FRadioGroupHandle {
  element: HTMLElement;
  update(patch: Partial<FRadioGroupOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

let radioSeq = 0;

export function FRadioGroup(initial: FRadioGroupOptions): FRadioGroupHandle {
  const element = document.createElement('div');
  element.className = 'fc-radio-group';
  element.setAttribute('role', 'radiogroup');

  const groupName = initial.name ?? `fc-radio-group-${++radioSeq}`;

  let state: FRadioGroupOptions & Required<Pick<FRadioGroupOptions, 'orientation' | 'disabled'>> = {
    ...initial,
    orientation: initial.orientation ?? 'horizontal',
    disabled: initial.disabled ?? false,
  };

  const render = () => {
    element.replaceChildren();

    for (const option of state.options) {
      const label = document.createElement('label');
      label.className = 'fc-radio';
      label.dataset.checked = option.value === state.value ? 'true' : 'false';
      const disabled = state.disabled || option.disabled;
      label.dataset.disabled = disabled ? 'true' : 'false';

      const input = document.createElement('input');
      input.type = 'radio';
      input.className = 'fc-radio__input';
      input.name = groupName;
      input.value = option.value;
      input.checked = option.value === state.value;
      input.disabled = !!disabled;

      const dot = document.createElement('span');
      dot.className = 'fc-radio__dot';
      dot.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.className = 'fc-radio__label';
      text.textContent = option.label;

      label.append(input, dot, text);
      element.append(label);
    }

    element.dataset.orientation = state.orientation;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  // change 冒泡到容器，外面挂一次就够
  element.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement | null;
    if (!target || target.type !== 'radio') return;
    state.value = target.value;
    render();
  });

  const apply = (patch: Partial<FRadioGroupOptions>) => {
    const needsRender = 'options' in patch || 'disabled' in patch;
    state = { ...state, ...patch };
    if (needsRender) render();
    else {
      element.dataset.orientation = state.orientation;
      element.querySelectorAll<HTMLLabelElement>('.fc-radio').forEach((label) => {
        const input = label.querySelector<HTMLInputElement>('.fc-radio__input');
        if (!input) return;
        const checked = input.value === state.value;
        input.checked = checked;
        label.dataset.checked = checked ? 'true' : 'false';
      });
    }
  };

  apply(initial);
  render();

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.querySelector<HTMLInputElement>('input[type="radio"]')?.focus(),
  };
}
