// 分隔线。

import { h } from '../../core/dom';

export interface FDividerOptions {
  orientation?: 'horizontal' | 'vertical';
  /** 视觉轻重：default 走 stroke2，large 走 stroke1 */
  size?: 'default' | 'large';
  inset?: boolean;
}

export interface FDividerHandle {
  element: HTMLElement;
  update(patch: Partial<FDividerOptions>): void;
}

export function FDivider(initial: FDividerOptions = {}): FDividerHandle {
  const element = h('div', 'fc-divider');
  element.setAttribute('role', 'separator');

  let state: Required<FDividerOptions> = {
    orientation: 'horizontal',
    size: 'default',
    inset: false,
    ...initial,
  };

  const apply = (patch: Partial<FDividerOptions>) => {
    state = { ...state, ...patch };
    element.dataset.orientation = state.orientation;
    element.dataset.size = state.size;
    element.dataset.inset = state.inset ? 'true' : 'false';
  };

  apply(initial);

  return { element, update: apply };
}
