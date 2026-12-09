// 开关（toggle）。受控：点击只抛 change，值靠 update({ checked }) 灌进来。
// 受控件就算父组件暂时没接也会亮，视觉状态永远等于 checked。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FSwitchOptions {
  checked?: boolean;
  label?: string;
  /** 官方只有 small / medium 两档 */
  size?: Extract<FluentSize, 'small' | 'medium'>;
  disabled?: boolean;
  /** 无障碍名称，label 为空时用 */
  ariaLabel?: string;
}

export interface FSwitchChangeDetail {
  checked: boolean;
}

export interface FSwitchHandle {
  element: HTMLElement;
  update(patch: Partial<FSwitchOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

let switchSeq = 0;

export function FSwitch(initial: FSwitchOptions = {}): FSwitchHandle {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'fc-switch';
  element.setAttribute('role', 'switch');

  const track = document.createElement('span');
  track.className = 'fc-switch__track';
  const thumb = document.createElement('span');
  thumb.className = 'fc-switch__thumb';
  track.append(thumb);

  const labelEl = document.createElement('span');
  labelEl.className = 'fc-switch__label';

  element.append(track, labelEl);

  const id = `fc-switch-${++switchSeq}`;
  track.id = id;
  labelEl.id = `${id}-label`;

  let state: Required<Pick<FSwitchOptions, 'checked' | 'size' | 'disabled'>> & FSwitchOptions = {
    checked: false,
    size: 'medium',
    disabled: false,
    ...initial,
  };

  const apply = (patch: Partial<FSwitchOptions>) => {
    state = { ...state, ...patch };
    const checked = !!state.checked;

    element.dataset.checked = checked ? 'true' : 'false';
    element.dataset.size = state.size;
    element.setAttribute('aria-checked', checked ? 'true' : 'false');
    element.disabled = state.disabled;

    labelEl.textContent = state.label ?? '';
    labelEl.hidden = !state.label;

    const name = state.ariaLabel ?? state.label;
    if (name) element.setAttribute('aria-label', name);
    else element.removeAttribute('aria-label');
  };

  element.addEventListener('click', () => {
    if (element.disabled) return;
    const next = !state.checked;
    element.dispatchEvent(
      new CustomEvent<FSwitchChangeDetail>('change', { detail: { checked: next }, bubbles: true }),
    );
  });

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.focus(),
  };
}
