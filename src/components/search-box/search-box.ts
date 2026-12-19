// 搜索框。回车抛 search，点清空抛 clear；输入过程走原生 input，不节流不防抖。
// 比 text-field 的 search 变体多两件事：清空按钮、显式的 search 事件。

import { h } from '../../core/dom';
import { glyph, icon } from '../../core/icon';
import { fLabel } from '../../core/labels';

export type FluentSize = 'small' | 'medium' | 'large';

export interface FSearchBoxOptions {
  value?: string;
  placeholder?: string;
  size?: FluentSize;
  disabled?: boolean;
  ariaLabel?: string;
  name?: string;
}

export interface FSearchBoxHandle {
  element: HTMLElement;
  control: HTMLInputElement;
  update(patch: Partial<FSearchBoxOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

const searchGlyph = (): SVGSVGElement =>
  icon('M7 1.5a5.5 5.5 0 0 1 4.4 8.8l3 3a1 1 0 1 1-1.5 1.4l-3-3A5.5 5.5 0 1 1 7 1.5zm0 2a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z');

const clearGlyph = (): SVGSVGElement => icon(glyph.close, 12);

export function FSearchBox(initial: FSearchBoxOptions = {}): FSearchBoxHandle {
  const element = h('div', 'fc-search-box');

  const control = document.createElement('input');
  control.type = 'search';
  control.className = 'fc-search-box__control';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'fc-search-box__clear fc-focusable';
  clearBtn.setAttribute('aria-label', '清空搜索');
  clearBtn.append(clearGlyph());

  // 放大镜放右侧，做成可点击的搜索按钮（WinUI AutoSuggestBox 的查询按钮在右侧）
  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.className = 'fc-search-box__search fc-focusable';
  searchBtn.setAttribute('aria-label', '搜索');
  searchBtn.append(searchGlyph());

  element.append(control, clearBtn, searchBtn);

  let state: Required<Pick<FSearchBoxOptions, 'value' | 'size' | 'disabled'>> & FSearchBoxOptions = {
    value: '',
    size: 'medium',
    disabled: false,
    ...initial,
  };

  const syncFilled = () => {
    element.dataset.filled = state.value ? 'true' : 'false';
  };

  const apply = (patch: Partial<FSearchBoxOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.dataset.disabled = state.disabled ? 'true' : 'false';
    control.disabled = !!state.disabled;
    if (state.value !== undefined) control.value = state.value;
    if (state.placeholder !== undefined) control.placeholder = state.placeholder;
    if (state.name) control.name = state.name;
    else control.removeAttribute('name');
    clearBtn.disabled = !!state.disabled;
    searchBtn.disabled = !!state.disabled;
    control.setAttribute('aria-label', fLabel('search', state.ariaLabel));
    syncFilled();
  };

  control.addEventListener('input', () => {
    state = { ...state, value: control.value };
    syncFilled();
  });

  const emitSearch = () => {
    element.dispatchEvent(new CustomEvent('search', { detail: { value: control.value }, bubbles: true }));
  };

  control.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      emitSearch();
    }
  });

  searchBtn.addEventListener('click', () => {
    if (state.disabled) return;
    emitSearch();
  });

  clearBtn.addEventListener('click', () => {
    apply({ value: '' });
    element.dispatchEvent(new CustomEvent('clear', { detail: { value: '' }, bubbles: true }));
    control.focus();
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
