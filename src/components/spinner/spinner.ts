// 加载圈。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FSpinnerOptions {
  size?: FluentSize;
  label?: string;
  ariaLabel?: string;
}

export interface FSpinnerHandle {
  element: HTMLElement;
  update(patch: Partial<FSpinnerOptions>): void;
}

export function FSpinner(initial: FSpinnerOptions = {}): FSpinnerHandle {
  const element = document.createElement('div');
  element.className = 'fc-spinner';
  element.setAttribute('role', 'progressbar');

  const ring = document.createElement('span');
  ring.className = 'fc-spinner__ring';
  ring.setAttribute('aria-hidden', 'true');

  const label = document.createElement('span');
  label.className = 'fc-spinner__label';

  element.append(ring, label);

  let state: Required<Pick<FSpinnerOptions, 'size'>> & FSpinnerOptions = { size: 'medium', ...initial };

  const apply = (patch: Partial<FSpinnerOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    label.textContent = state.label ?? '';

    const name = state.ariaLabel ?? state.label;
    if (name) element.setAttribute('aria-label', name);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}
