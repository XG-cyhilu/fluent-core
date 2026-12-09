// 徽标 + 计数徽标。

export type FBadgeAppearance = 'brand' | 'danger' | 'success' | 'warning' | 'subtle' | 'outline';

export interface FBadgeOptions {
  text?: string;
  appearance?: FBadgeAppearance;
  size?: 'small' | 'medium' | 'large';
  shape?: 'rounded' | 'circular';
}

export interface FBadgeHandle {
  element: HTMLElement;
  update(patch: Partial<FBadgeOptions>): void;
}

export function FBadge(initial: FBadgeOptions = {}): FBadgeHandle {
  const element = document.createElement('span');
  element.className = 'fc-badge';

  let state: Required<Pick<FBadgeOptions, 'appearance' | 'size' | 'shape'>> & FBadgeOptions = {
    appearance: 'brand',
    size: 'medium',
    shape: 'rounded',
    ...initial,
  };

  const apply = (patch: Partial<FBadgeOptions>) => {
    state = { ...state, ...patch };
    element.dataset.appearance = state.appearance;
    element.dataset.size = state.size;
    element.dataset.shape = state.shape;
    element.textContent = state.text ?? '';
  };

  apply(initial);

  return { element, update: apply };
}

export interface FCounterBadgeOptions {
  count?: number;
  max?: number;
  showZero?: boolean;
  appearance?: FBadgeAppearance;
  ariaLabel?: string;
}

export interface FCounterBadgeHandle {
  element: HTMLElement;
  update(patch: Partial<FCounterBadgeOptions>): void;
}

export function FCounterBadge(initial: FCounterBadgeOptions = {}): FCounterBadgeHandle {
  const element = document.createElement('span');
  element.className = 'fc-badge fc-counter-badge';

  let state: Required<Pick<FCounterBadgeOptions, 'count' | 'max' | 'showZero' | 'appearance'>> &
    FCounterBadgeOptions = {
    count: 0,
    max: 99,
    showZero: false,
    appearance: 'brand',
    ...initial,
  };

  const apply = (patch: Partial<FCounterBadgeOptions>) => {
    state = { ...state, ...patch };

    const visible = state.count > 0 || state.showZero;
    element.hidden = !visible;
    element.dataset.appearance = state.appearance;
    element.textContent = state.count > state.max ? `${state.max}+` : String(state.count);

    const name = state.ariaLabel ?? `${state.count} 条未读`;
    element.setAttribute('aria-label', name);
  };

  apply(initial);

  return { element, update: apply };
}
