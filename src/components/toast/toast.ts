// 提示条。只管长相，生命周期（几秒消失、堆在哪个角落）交给外面。

import { fLabel } from '../../core/labels';

export type FToastIntent = 'info' | 'success' | 'warning' | 'error';

export interface FToastOptions {
  title: string;
  text?: string;
  intent?: FToastIntent;
  icon?: Node | null;
  action?: Node | null;
  ariaLabel?: string;
}

export interface FToastHandle {
  element: HTMLElement;
  update(patch: Partial<FToastOptions>): void;
}

export function FToast(initial: FToastOptions): FToastHandle {
  const element = document.createElement('div');
  element.className = 'fc-toast';
  element.setAttribute('role', 'status');

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-toast__icon';

  const body = document.createElement('div');
  body.className = 'fc-toast__body';
  const titleEl = document.createElement('div');
  titleEl.className = 'fc-toast__title';
  const textEl = document.createElement('div');
  textEl.className = 'fc-toast__text';
  body.append(titleEl, textEl);

  const actionSlot = document.createElement('div');
  actionSlot.className = 'fc-toast__action';
  actionSlot.setAttribute('role', 'group');
  actionSlot.setAttribute('aria-label', fLabel('actions'));

  element.append(iconSlot, body, actionSlot);

  let state: FToastOptions & Required<Pick<FToastOptions, 'intent'>> = {
    ...initial,
    intent: initial.intent ?? 'info',
  };
  let icon: Node | null = null;
  let action: Node | null = null;

  const apply = (patch: Partial<FToastOptions>) => {
    state = { ...state, ...patch };

    element.dataset.intent = state.intent;
    const alert = state.intent === 'error';
    element.setAttribute('role', alert ? 'alert' : 'status');
    element.setAttribute('aria-live', alert ? 'assertive' : 'polite');
    element.setAttribute('aria-atomic', 'true');
    actionSlot.setAttribute('aria-label', fLabel('actions'));
    titleEl.textContent = state.title;
    textEl.textContent = state.text ?? '';

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
    if ('action' in patch && patch.action !== action) {
      actionSlot.replaceChildren();
      if (patch.action) actionSlot.append(patch.action);
      action = patch.action ?? null;
    }

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}
