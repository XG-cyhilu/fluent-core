// 进度条。值只有 value/max，百分比和 aria 都在内部算完。

import { h } from '../../core/dom';

export interface FProgressOptions {
  /** 0 ~ max */
  value?: number;
  max?: number;
  indeterminate?: boolean;
  thickness?: 'small' | 'medium';
  /** 轨道下方文字，默认显示百分比；传 false 就不显示 */
  showText?: boolean;
  validation?: 'none' | 'error' | 'success';
  ariaLabel?: string;
}

export interface FProgressHandle {
  element: HTMLElement;
  update(patch: Partial<FProgressOptions>): void;
}

export function FProgress(initial: FProgressOptions = {}): FProgressHandle {
  const element = h('div', 'fc-progress');
  element.setAttribute('role', 'progressbar');

  const track = h('div', 'fc-progress__track');
  track.setAttribute('role', 'presentation');
  track.setAttribute('aria-hidden', 'true');
  const fill = h('div', 'fc-progress__fill');
  const bar1 = h('div', 'fc-progress__bar fc-progress__bar--1');
  const bar2 = h('div', 'fc-progress__bar fc-progress__bar--2');
  track.append(fill, bar1, bar2);

  const text = h('span', 'fc-progress__text');

  element.append(track, text);

  let state: Required<Pick<FProgressOptions, 'value' | 'max' | 'indeterminate' | 'thickness' | 'showText' | 'validation'>> &
    FProgressOptions = {
    value: 0,
    max: 1,
    indeterminate: false,
    thickness: 'small',
    showText: true,
    validation: 'none',
    ...initial,
  };

  const apply = (patch: Partial<FProgressOptions>) => {
    state = { ...state, ...patch };

    element.dataset.thickness = state.thickness;
    element.dataset.indeterminate = state.indeterminate ? 'true' : 'false';
    element.dataset.validation = state.validation;

    const max = state.max || 1;
    const ratio = Math.min(1, Math.max(0, state.value / max));
    fill.style.setProperty('--fc-progressValue', `${ratio * 100}%`);

    if (state.indeterminate) {
      element.removeAttribute('aria-valuenow');
      element.removeAttribute('aria-valuemin');
      element.removeAttribute('aria-valuemax');
      element.setAttribute('aria-busy', 'true');
    } else {
      element.setAttribute('aria-valuenow', String(state.value));
      element.setAttribute('aria-valuemin', '0');
      element.setAttribute('aria-valuemax', String(max));
      element.setAttribute('aria-valuetext', `${Math.round(ratio * 100)}%`);
      element.removeAttribute('aria-busy');
    }

    text.textContent = state.showText && !state.indeterminate ? `${Math.round(ratio * 100)}%` : '';

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}

