// 数字步进器。值受控，步进/手输最后都落到 update({ value })，同时抛 change。
// 精度只跟 step 的小数位数有关，不猜业务单位。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FSpinButtonOptions {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: FluentSize;
  disabled?: boolean;
  ariaLabel?: string;
  name?: string;
}

export interface FSpinButtonHandle {
  element: HTMLElement;
  control: HTMLInputElement;
  update(patch: Partial<FSpinButtonOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

const decimalsOf = (step: number): number => {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
};

const chevron = (up: boolean): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', up ? 'M6 3l3.5 4h-7z' : 'M6 9l3.5-4h-7z');
  svg.append(path);
  return svg;
};

export function FSpinButton(initial: FSpinButtonOptions = {}): FSpinButtonHandle {
  const element = document.createElement('div');
  element.className = 'fc-spin-button';

  const control = document.createElement('input');
  control.type = 'text';
  control.inputMode = 'decimal';
  control.className = 'fc-spin-button__control';

  const steppers = document.createElement('div');
  steppers.className = 'fc-spin-button__steppers';
  const upBtn = document.createElement('button');
  upBtn.type = 'button';
  upBtn.className = 'fc-spin-button__step';
  upBtn.setAttribute('aria-label', '增加');
  upBtn.append(chevron(true));
  const downBtn = document.createElement('button');
  downBtn.type = 'button';
  downBtn.className = 'fc-spin-button__step';
  downBtn.setAttribute('aria-label', '减少');
  downBtn.append(chevron(false));
  steppers.append(upBtn, downBtn);

  element.append(control, steppers);

  let state: Required<Pick<FSpinButtonOptions, 'value' | 'min' | 'max' | 'step' | 'size' | 'disabled'>> &
    FSpinButtonOptions = {
    value: 0,
    min: -Infinity,
    max: Infinity,
    step: 1,
    size: 'medium',
    disabled: false,
    ...initial,
  };

  const decimals = (): number => decimalsOf(state.step);

  const clamp = (value: number): number => {
    const bounded = Math.min(state.max, Math.max(state.min, value));
    const d = decimals();
    return d > 0 ? Number(bounded.toFixed(d)) : Math.round(bounded);
  };

  const format = (value: number): string => {
    if (!Number.isFinite(value)) return '';
    const d = decimals();
    return d > 0 ? value.toFixed(d) : String(value);
  };

  const emit = (value: number) => {
    element.dispatchEvent(new CustomEvent('change', { detail: { value }, bubbles: true }));
  };

  const apply = (patch: Partial<FSpinButtonOptions>) => {
    state = { ...state, ...patch };

    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';

    control.value = format(state.value);
    control.disabled = !!state.disabled;
    if (state.name) control.name = state.name;
    else control.removeAttribute('name');
    if (state.ariaLabel) control.setAttribute('aria-label', state.ariaLabel);
    else control.removeAttribute('aria-label');

    upBtn.disabled = !!state.disabled || state.value >= state.max;
    downBtn.disabled = !!state.disabled || state.value <= state.min;
  };

  const commit = (value: number) => {
    const next = clamp(value);
    if (next === state.value) {
      control.value = format(state.value);
      return;
    }
    apply({ value: next });
    emit(next);
  };

  upBtn.addEventListener('click', () => commit(state.value + state.step));
  downBtn.addEventListener('click', () => commit(state.value - state.step));

  control.addEventListener('blur', () => {
    const parsed = Number(control.value);
    if (control.value.trim() === '' || !Number.isFinite(parsed)) {
      control.value = format(state.value);
      return;
    }
    commit(parsed);
  });

  control.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const parsed = Number(control.value);
      if (Number.isFinite(parsed)) commit(parsed);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      commit(state.value + state.step);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      commit(state.value - state.step);
    }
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
