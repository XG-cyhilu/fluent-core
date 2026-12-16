// 浮层。内容任意 Node，开合由 open 决定；点外面 / Esc 只抛 dismiss。

import { h } from '../../core/dom';
import { createDismiss } from '../../core/dismiss';

export type FPopoverPlacement = 'top' | 'bottom' | 'start' | 'end';

export interface FPopoverOptions {
  open?: boolean;
  anchor: Node | null;
  content?: Node | Node[] | null;
  placement?: FPopoverPlacement;
  ariaLabel?: string;
}

export interface FPopoverHandle {
  element: HTMLElement;
  update(patch: Partial<FPopoverOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  close(): void;
}

export function FPopover(initial: FPopoverOptions): FPopoverHandle {
  const element = h('span', 'fc-popover');
  element.dataset.open = initial.open ? 'true' : 'false';
  element.dataset.placement = initial.placement ?? 'bottom';

  const anchorSlot = h('span', 'fc-popover__anchor');

  const surface = h('div', 'fc-popover__surface');
  surface.setAttribute('role', 'dialog');

  element.append(anchorSlot, surface);

  let state: FPopoverOptions & Required<Pick<FPopoverOptions, 'open' | 'placement'>> = {
    ...initial,
    open: initial.open ?? false,
    placement: initial.placement ?? 'bottom',
    anchor: initial.anchor,
  };

  const dispatchDismiss = () => element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  const dismiss = createDismiss({ element, onOutside: dispatchDismiss, onEscape: dispatchDismiss });

  const apply = (patch: Partial<FPopoverOptions>) => {
    state = { ...state, ...patch };

    element.dataset.open = state.open ? 'true' : 'false';
    element.dataset.placement = state.placement;
    surface.setAttribute('aria-hidden', state.open ? 'false' : 'true');
    if (state.ariaLabel) surface.setAttribute('aria-label', state.ariaLabel);
    else surface.removeAttribute('aria-label');

    if ('anchor' in patch) {
      anchorSlot.replaceChildren();
      if (patch.anchor) anchorSlot.append(patch.anchor);
    }

    if ('content' in patch) {
      surface.replaceChildren();
      if (Array.isArray(patch.content)) surface.append(...patch.content);
      else if (patch.content) surface.append(patch.content);
    }

    if (state.open) dismiss.start();
    else dismiss.stop();
  };

  apply({ anchor: initial.anchor, content: initial.content });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    close: () => apply({ open: false }),
  };
}
