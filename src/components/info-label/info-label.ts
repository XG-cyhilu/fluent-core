// 信息标签。一行说明文字，可选前置图标。

export interface FInfoLabelOptions {
  text: string;
  icon?: Node | null;
  size?: 'small' | 'medium';
}

export interface FInfoLabelHandle {
  element: HTMLElement;
  update(patch: Partial<FInfoLabelOptions>): void;
}

export function FInfoLabel(initial: FInfoLabelOptions): FInfoLabelHandle {
  const element = document.createElement('span');
  element.className = 'fc-info-label';

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-info-label__icon';
  const textEl = document.createElement('span');
  textEl.className = 'fc-info-label__text';

  element.append(iconSlot, textEl);

  let state: FInfoLabelOptions & Required<Pick<FInfoLabelOptions, 'size'>> = {
    ...initial,
    size: initial.size ?? 'medium',
  };
  let icon: Node | null = null;

  const apply = (patch: Partial<FInfoLabelOptions>) => {
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    textEl.textContent = state.text;

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
  };

  apply(initial);

  return { element, update: apply };
}
