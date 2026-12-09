// 消息条。静态一条，出现/消失由外面管；主动关只抛 dismiss。

import { fLabel } from '../../core/labels';

export type FMessageBarIntent = 'info' | 'success' | 'warning' | 'error';

export interface FMessageBarOptions {
  title?: string;
  body?: string;
  intent?: FMessageBarIntent;
  icon?: Node | null;
  actions?: Node | null;
  dismissible?: boolean;
  ariaLabel?: string;
}

export interface FMessageBarHandle {
  element: HTMLElement;
  update(patch: Partial<FMessageBarOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const dismissGlyph = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M2.4 2.4a.9.9 0 0 1 1.3 0L6 4.7l2.3-2.3a.9.9 0 1 1 1.3 1.3L7.3 6l2.3 2.3a.9.9 0 1 1-1.3 1.3L6 7.3l-2.3 2.3a.9.9 0 1 1-1.3-1.3L4.7 6 2.4 3.7a.9.9 0 0 1 0-1.3z',
  );
  svg.append(path);
  return svg;
};

export function FMessageBar(initial: FMessageBarOptions = {}): FMessageBarHandle {
  const element = document.createElement('div');
  element.className = 'fc-message-bar';
  element.setAttribute('role', 'status');

  const iconSlot = document.createElement('span');
  iconSlot.className = 'fc-message-bar__icon';

  const content = document.createElement('div');
  content.className = 'fc-message-bar__content';
  const titleEl = document.createElement('div');
  titleEl.className = 'fc-message-bar__title';
  const bodyEl = document.createElement('div');
  bodyEl.className = 'fc-message-bar__body';
  content.append(titleEl, bodyEl);

  const actions = document.createElement('div');
  actions.className = 'fc-message-bar__actions';
  actions.setAttribute('role', 'group');
  actions.setAttribute('aria-label', fLabel('actions'));

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'fc-message-bar__dismiss';
  dismissBtn.setAttribute('aria-label', fLabel('dismiss'));
  dismissBtn.append(dismissGlyph());

  element.append(iconSlot, content, actions, dismissBtn);

  let state: Required<Pick<FMessageBarOptions, 'intent' | 'dismissible'>> & FMessageBarOptions = {
    intent: 'info',
    dismissible: true,
    ...initial,
  };
  let icon: Node | null = null;
  let action: Node | null = null;

  const apply = (patch: Partial<FMessageBarOptions>) => {
    state = { ...state, ...patch };

    element.dataset.intent = state.intent;
    const urgent = state.intent === 'error' || state.intent === 'warning';
    element.setAttribute('role', urgent ? 'alert' : 'status');
    element.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
    element.setAttribute('aria-atomic', 'true');
    titleEl.textContent = state.title ?? '';
    bodyEl.textContent = state.body ?? '';
    dismissBtn.hidden = !state.dismissible;
    dismissBtn.setAttribute('aria-label', fLabel('dismiss'));
    actions.setAttribute('aria-label', fLabel('actions'));

    if ('icon' in patch && patch.icon !== icon) {
      iconSlot.replaceChildren();
      if (patch.icon) iconSlot.append(patch.icon);
      icon = patch.icon ?? null;
    }
    if ('actions' in patch && patch.actions !== action) {
      actions.replaceChildren();
      if (patch.actions) actions.append(patch.actions);
      action = patch.actions ?? null;
    }

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  dismissBtn.addEventListener('click', () => {
    element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  });

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
