// 图标按钮。图标是 Node，不猜 svg 字符串。

export type FluentSize = 'small' | 'medium' | 'large';
export type FIconButtonAppearance = 'primary' | 'secondary' | 'subtle' | 'transparent';

export interface FIconButtonOptions {
  /** 无障碍名称，必填，会落到 aria-label / title */
  label: string;
  icon?: Node | null;
  appearance?: FIconButtonAppearance;
  size?: FluentSize;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export interface FIconButtonHandle {
  element: HTMLButtonElement;
  update(patch: Partial<FIconButtonOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

export function FIconButton(initial: FIconButtonOptions): FIconButtonHandle {
  const element = document.createElement('button');
  element.type = initial.type ?? 'button';
  element.className = 'fc-icon-btn fc-control';

  const glyph = document.createElement('span');
  glyph.className = 'fc-icon-btn__glyph';
  element.append(glyph);

  let state: FIconButtonOptions = {
    appearance: 'subtle',
    size: 'medium',
    disabled: false,
    ...initial,
  };
  let icon: Node | null = null;

  const apply = (patch: Partial<FIconButtonOptions>) => {
    state = { ...state, ...patch };

    element.dataset.appearance = state.appearance ?? 'subtle';
    element.dataset.size = state.size ?? 'medium';
    element.disabled = !!state.disabled;

    if (state.label) {
      element.setAttribute('aria-label', state.label);
      element.title = state.label;
    }

    if ('icon' in patch && patch.icon !== icon) {
      glyph.replaceChildren();
      if (patch.icon) glyph.append(patch.icon);
      icon = patch.icon ?? null;
    }
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.focus(),
  };
}
