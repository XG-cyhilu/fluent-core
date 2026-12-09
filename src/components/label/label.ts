// 标签。htmlFor 一给就绑上，必填星号自绘。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FLabelOptions {
  text?: string;
  htmlFor?: string;
  required?: boolean;
  size?: FluentSize;
  disabled?: boolean;
}

export interface FLabelHandle {
  element: HTMLLabelElement;
  update(patch: Partial<FLabelOptions>): void;
}

export function FLabel(initial: FLabelOptions = {}): FLabelHandle {
  const element = document.createElement('label');
  element.className = 'fc-label';

  const textEl = document.createElement('span');
  textEl.className = 'fc-label__text';
  const requiredEl = document.createElement('span');
  requiredEl.className = 'fc-label__required';
  requiredEl.textContent = '*';
  requiredEl.setAttribute('aria-hidden', 'true');

  element.append(textEl, requiredEl);

  let state: Required<Pick<FLabelOptions, 'size' | 'required' | 'disabled'>> & FLabelOptions = {
    size: 'medium',
    required: false,
    disabled: false,
    ...initial,
  };

  const apply = (patch: Partial<FLabelOptions>) => {
    state = { ...state, ...patch };

    textEl.textContent = state.text ?? '';
    requiredEl.textContent = state.required ? '*' : '';
    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';

    if (state.htmlFor) element.htmlFor = state.htmlFor;
    else element.removeAttribute('for');
  };

  apply(initial);

  return { element, update: apply };
}
