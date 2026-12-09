// 工具栏。items 里可以直接写 'divider' / 'spacer' 两个字面量，省得外面自己捏 div。

export interface FToolbarOptions {
  items: (Node | 'divider' | 'spacer')[];
  appearance?: 'subtle' | 'transparent';
  ariaLabel?: string;
}

export interface FToolbarHandle {
  element: HTMLElement;
  update(patch: Partial<FToolbarOptions>): void;
}

export function FToolbar(initial: FToolbarOptions): FToolbarHandle {
  const element = document.createElement('div');
  element.className = 'fc-toolbar';
  element.setAttribute('role', 'toolbar');

  let state: FToolbarOptions & Required<Pick<FToolbarOptions, 'appearance'>> = {
    ...initial,
    appearance: initial.appearance ?? 'subtle',
  };

  const apply = (patch: Partial<FToolbarOptions>) => {
    state = { ...state, ...patch };
    element.dataset.appearance = state.appearance;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');

    if ('items' in patch) {
      element.replaceChildren();
      for (const item of state.items) {
        if (item === 'divider') {
          const line = document.createElement('span');
          line.className = 'fc-toolbar__divider';
          line.setAttribute('aria-hidden', 'true');
          element.append(line);
        } else if (item === 'spacer') {
          const spacer = document.createElement('span');
          spacer.className = 'fc-toolbar__spacer';
          element.append(spacer);
        } else {
          element.append(item);
        }
      }
    }
  };

  apply(initial);

  return { element, update: apply };
}
