// 取色器：色块 + hex，点开系统取色框，change 里给值。
// 色板：一排圆点，选中哪个只往外说，不自己记。

export interface FColorPickerOptions {
  value?: string;
  disabled?: boolean;
  ariaLabel?: string;
  name?: string;
}

export interface FColorPickerHandle {
  element: HTMLElement;
  control: HTMLInputElement;
  update(patch: Partial<FColorPickerOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

export function FColorPicker(initial: FColorPickerOptions = {}): FColorPickerHandle {
  const element = document.createElement('div');
  element.className = 'fc-color-picker';

  const swatch = document.createElement('span');
  swatch.className = 'fc-color-picker__swatch';

  const control = document.createElement('input');
  control.type = 'color';
  control.className = 'fc-color-picker__native';
  swatch.append(control);

  const hex = document.createElement('span');
  hex.className = 'fc-color-picker__hex';

  element.append(swatch, hex);

  let state: Required<Pick<FColorPickerOptions, 'value' | 'disabled'>> & FColorPickerOptions = {
    value: '#0f6cbd',
    disabled: false,
    ...initial,
  };

  const apply = (patch: Partial<FColorPickerOptions>) => {
    state = { ...state, ...patch };

    element.dataset.disabled = state.disabled ? 'true' : 'false';
    control.disabled = !!state.disabled;
    control.value = state.value;
    swatch.style.backgroundColor = state.value;
    hex.textContent = state.value;
    if (state.name) control.name = state.name;
    else control.removeAttribute('name');
    const label = state.ariaLabel ?? `选择颜色，当前 ${state.value}`;
    control.setAttribute('aria-label', label);
    element.title = label;
  };

  control.addEventListener('change', () => {
    apply({ value: control.value });
    element.dispatchEvent(new CustomEvent('change', { detail: { value: control.value }, bubbles: true }));
  });

  apply(initial);

  return {
    element,
    control,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}

export interface FSwatchPickerOptions {
  colors: string[];
  value?: string;
  size?: 'extra-small' | 'small' | 'medium' | 'large';
  shape?: 'square' | 'rounded' | 'circular';
  spacing?: 'small' | 'medium';
  disabled?: boolean;
  ariaLabel?: string;
}

export interface FSwatchPickerHandle {
  element: HTMLElement;
  update(patch: Partial<FSwatchPickerOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

export function FSwatchPicker(initial: FSwatchPickerOptions): FSwatchPickerHandle {
  const element = document.createElement('div');
  element.className = 'fc-swatch-picker';

  let state: FSwatchPickerOptions &
    Required<Pick<FSwatchPickerOptions, 'colors' | 'size' | 'shape' | 'spacing' | 'disabled'>> = {
    ...initial,
    colors: initial.colors,
    size: initial.size ?? 'medium',
    shape: initial.shape ?? 'square',
    spacing: initial.spacing ?? 'medium',
    disabled: initial.disabled ?? false,
  };

  const apply = (patch: Partial<FSwatchPickerOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.dataset.shape = state.shape;
    element.dataset.spacing = state.spacing;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.setAttribute('aria-label', '选择颜色');
    element.setAttribute('role', 'listbox');

    if (
      'colors' in patch ||
      'value' in patch ||
      'disabled' in patch ||
      'size' in patch ||
      'shape' in patch ||
      'spacing' in patch
    ) {
      element.replaceChildren();
      for (const color of state.colors) {
        const swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'fc-swatch';
        swatch.dataset.value = color;
        swatch.dataset.selected = color === state.value ? 'true' : 'false';
        swatch.style.backgroundColor = color;
        swatch.disabled = !!state.disabled;
        swatch.setAttribute('role', 'option');
        swatch.setAttribute('aria-selected', color === state.value ? 'true' : 'false');
        swatch.setAttribute('aria-label', color);
        swatch.title = color;
        swatch.addEventListener('click', () => {
          if (state.disabled) return;
          apply({ value: color });
          element.dispatchEvent(new CustomEvent('change', { detail: { value: color }, bubbles: true }));
        });
        element.append(swatch);
      }
    }
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
