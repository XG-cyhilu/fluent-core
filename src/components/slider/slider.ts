// 滑块。原生 input[type=range]，值和填充比例都由 update 说了算。
// 拖动时先抛 input（拖动中）/ change（松手），外面按需回灌。

export type FluentSize = 'small' | 'medium';

export interface FSliderOptions {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: FluentSize;
  disabled?: boolean;
  /** 右侧数值显示，默认关 */
  showValue?: boolean;
  ariaLabel?: string;
}

export interface FSliderHandle {
  element: HTMLElement;
  input: HTMLInputElement;
  update(patch: Partial<FSliderOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

export function FSlider(initial: FSliderOptions = {}): FSliderHandle {
  const element = document.createElement('div');
  element.className = 'fc-slider';

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'fc-slider__input';

  const valueEl = document.createElement('span');
  valueEl.className = 'fc-slider__value';

  element.append(input, valueEl);

  let state: Required<Pick<FSliderOptions, 'value' | 'min' | 'max' | 'step' | 'size' | 'disabled' | 'showValue'>> &
    FSliderOptions = {
    value: 0,
    min: 0,
    max: 100,
    step: 1,
    size: 'medium',
    disabled: false,
    showValue: false,
    ...initial,
  };

  const apply = (patch: Partial<FSliderOptions>) => {
    state = { ...state, ...patch };

    input.min = String(state.min);
    input.max = String(state.max);
    input.step = String(state.step);
    input.value = String(state.value);
    input.disabled = state.disabled;
    element.dataset.size = state.size;

    if (state.ariaLabel) input.setAttribute('aria-label', state.ariaLabel);
    else input.removeAttribute('aria-label');

    valueEl.textContent = state.showValue ? String(state.value) : '';

    const span = state.max - state.min || 1;
    const pct = ((state.value - state.min) / span) * 100;
    input.style.setProperty('--fc-sliderFill', `${Math.min(100, Math.max(0, pct))}%`);
  };

  input.addEventListener('input', () => {
    apply({ value: Number(input.value) });
    valueEl.textContent = state.showValue ? input.value : '';
    const span = state.max - state.min || 1;
    input.style.setProperty(
      '--fc-sliderFill',
      `${Math.min(100, Math.max(0, ((Number(input.value) - state.min) / span) * 100))}%`,
    );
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
