// 卡片。容器，三种外观，三块插槽。内容是什么它不管。

import { h } from '../../core/dom';

export type FCardAppearance = 'outline' | 'filled' | 'subtle';

export interface FCardOptions {
  header?: Node | null;
  content?: Node | Node[] | null;
  footer?: Node | null;
  appearance?: FCardAppearance;
  interactive?: boolean;
}

export interface FCardHandle {
  element: HTMLElement;
  update(patch: Partial<FCardOptions>): void;
}

const fill = (slot: HTMLElement, value: Node | Node[] | null | undefined) => {
  slot.replaceChildren();
  if (!value) return;
  if (Array.isArray(value)) slot.append(...value);
  else slot.append(value);
};

export function FCard(initial: FCardOptions = {}): FCardHandle {
  const element = h('div', 'fc-card');

  const header = h('div', 'fc-card__header');
  const body = h('div', 'fc-card__body');
  const footer = h('div', 'fc-card__footer');
  element.append(header, body, footer);

  let state: Required<Pick<FCardOptions, 'appearance' | 'interactive'>> & FCardOptions = {
    appearance: 'outline',
    interactive: false,
    ...initial,
  };

  const apply = (patch: Partial<FCardOptions>) => {
    state = { ...state, ...patch };
    element.dataset.appearance = state.appearance;
    element.dataset.interactive = state.interactive ? 'true' : 'false';
    if ('header' in patch) fill(header, patch.header);
    if ('content' in patch) fill(body, patch.content);
    if ('footer' in patch) fill(footer, patch.footer);
  };

  apply({ header: initial.header, content: initial.content, footer: initial.footer });

  return { element, update: apply };
}
