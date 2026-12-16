// 消息条。静态一条，出现/消失由外面管；主动关只抛 dismiss。

import { h } from '../../core/dom';
import { glyph, icon } from '../../core/icon';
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

const dismissGlyph = (): SVGSVGElement => icon(glyph.close, 12);

export function FMessageBar(initial: FMessageBarOptions = {}): FMessageBarHandle {
  const element = h('div', 'fc-message-bar');
  element.setAttribute('role', 'status');

  const iconSlot = h('span', 'fc-message-bar__icon');

  const content = h('div', 'fc-message-bar__content');
  const titleEl = h('div', 'fc-message-bar__title');
  const bodyEl = h('div', 'fc-message-bar__body');
  content.append(titleEl, bodyEl);

  const actions = h('div', 'fc-message-bar__actions');
  actions.setAttribute('role', 'group');
  actions.setAttribute('aria-label', fLabel('actions'));

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'fc-message-bar__dismiss fc-focusable';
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
