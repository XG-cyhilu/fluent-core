// 标签页。受控：选中值来自 selected，点击只抛 change（detail.value）。
// 键盘左右箭头在容器上自己走。

export interface FTabOption {
  value: string;
  label: string;
  icon?: Node | null;
  disabled?: boolean;
}

export interface FTablistOptions {
  tabs: FTabOption[];
  selected?: string;
  size?: 'small' | 'medium';
  ariaLabel?: string;
}

export interface FTablistHandle {
  element: HTMLElement;
  update(patch: Partial<FTablistOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

export function FTablist(initial: FTablistOptions): FTablistHandle {
  const element = document.createElement('div');
  element.className = 'fc-tablist';
  element.setAttribute('role', 'tablist');

  let state: FTablistOptions & Required<Pick<FTablistOptions, 'size'>> = {
    ...initial,
    size: initial.size ?? 'medium',
  };

  const render = () => {
    element.replaceChildren();

    for (const tab of state.tabs) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'fc-tab';
      button.setAttribute('role', 'tab');
      button.dataset.value = tab.value;
      button.setAttribute('aria-selected', tab.value === state.selected ? 'true' : 'false');
      button.tabIndex = tab.value === state.selected ? 0 : -1;
      button.disabled = !!tab.disabled;

      const icon = document.createElement('span');
      icon.className = 'fc-tab__icon';
      if (tab.icon) icon.append(tab.icon);
      const label = document.createElement('span');
      label.textContent = tab.label;
      button.append(icon, label);

      button.addEventListener('click', () => {
        if (tab.disabled || tab.value === state.selected) return;
        element.dispatchEvent(
          new CustomEvent('change', { detail: { value: tab.value }, bubbles: true }),
        );
      });

      element.append(button);
    }

    element.dataset.size = state.size;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  const animateIndicator = (previousValue: string) => {
    const previousTab = element.querySelector<HTMLElement>(
      `.fc-tab[data-value="${previousValue}"]`,
    );
    const currentTab = element.querySelector<HTMLElement>(
      `.fc-tab[data-value="${state.selected ?? ''}"]`,
    );
    if (!previousTab || !currentTab) return;

    const previousRect = previousTab.getBoundingClientRect();
    const currentRect = currentTab.getBoundingClientRect();
    if (previousRect.width === 0 || currentRect.width === 0) return;

    // 先无动画地摆到上一页的位置，下一帧再归零，触发官方 400ms 滑动
    currentTab.dataset.animating = 'false';
    currentTab.style.setProperty('--fc-tabOffset', `${previousRect.left - currentRect.left}px`);
    currentTab.style.setProperty('--fc-tabScale', `${previousRect.width / currentRect.width}`);

    requestAnimationFrame(() => {
      currentTab.dataset.animating = 'true';
      currentTab.style.setProperty('--fc-tabOffset', '0px');
      currentTab.style.setProperty('--fc-tabScale', '1');
    });
  };

  const apply = (patch: Partial<FTablistOptions>) => {
    const previousSelected = state.selected;
    const needsRender = 'tabs' in patch;
    state = { ...state, ...patch };
    if (needsRender) {
      render();
      return;
    }
    element.dataset.size = state.size;
    element.querySelectorAll<HTMLButtonElement>('.fc-tab').forEach((tab) => {
      const selected = tab.dataset.value === state.selected;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });

    if (previousSelected && previousSelected !== state.selected) {
      animateIndicator(previousSelected);
    }
  };

  // 左右箭头切换选中（只抛事件，不自己改 selected）
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const enabled = state.tabs.filter((t) => !t.disabled);
    if (enabled.length === 0) return;
    const index = Math.max(0, enabled.findIndex((t) => t.value === state.selected));
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = enabled[(index + delta + enabled.length) % enabled.length];
    event.preventDefault();
    element.dispatchEvent(new CustomEvent('change', { detail: { value: next.value }, bubbles: true }));
    element.querySelector<HTMLButtonElement>(`.fc-tab[data-value="${next.value}"]`)?.focus();
  });

  apply(initial);
  render();

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.querySelector<HTMLButtonElement>('.fc-tab[aria-selected="true"]')?.focus(),
  };
}
