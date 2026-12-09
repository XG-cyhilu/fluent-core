// 加载圈。

import { fLabel } from '../../core/labels';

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

  // 官方 Spinner 的尾巴：两层 135deg 弧 + 105deg 遮罩，转起来时弧长会伸缩
  const tail = document.createElement('span');
  tail.className = 'fc-spinner__tail';
  ring.append(tail);

  const label = document.createElement('span');
  label.className = 'fc-spinner__label';

  element.append(ring, label);

  let state: Required<Pick<FSpinnerOptions, 'size'>> & FSpinnerOptions = { size: 'medium', ...initial };

  const apply = (patch: Partial<FSpinnerOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.setAttribute('aria-busy', 'true');
    label.textContent = state.label ?? '';

    element.setAttribute('aria-label', fLabel('spinner', state.ariaLabel ?? state.label));
  };

  apply(initial);

  return { element, update: apply };
}
