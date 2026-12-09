// 工具提示。包一层，不弹窗、不排队、不自己掐时间。

export interface FTooltipOptions {
  /** 提示文字 */
  text: string;
  /** 被包的内容 */
  content: Node | Node[] | null;
  placement?: 'top' | 'bottom';
}

export interface FTooltipHandle {
  element: HTMLElement;
  update(patch: Partial<FTooltipOptions>): void;
}

export function FTooltip(initial: FTooltipOptions): FTooltipHandle {
  const element = document.createElement('span');
  element.className = 'fc-tooltip';

  const surface = document.createElement('span');
  surface.className = 'fc-tooltip__surface';
  surface.setAttribute('role', 'tooltip');

  const host = document.createElement('span');
  host.className = 'fc-tooltip__host';

  element.append(surface, host);

  let state: FTooltipOptions & Required<Pick<FTooltipOptions, 'placement' | 'content'>> = {
    ...initial,
    placement: initial.placement ?? 'top',
    content: initial.content ?? null,
  };

  const apply = (patch: Partial<FTooltipOptions>) => {
    state = { ...state, ...patch };
    element.dataset.placement = state.placement;
    surface.textContent = state.text;

    if ('content' in patch) {
      host.replaceChildren();
      if (Array.isArray(patch.content)) host.append(...patch.content);
      else if (patch.content) host.append(patch.content);
    }
  };

  apply(initial);

  return { element, update: apply };
}
