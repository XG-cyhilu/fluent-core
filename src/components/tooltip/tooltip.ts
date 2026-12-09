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

let tooltipSeq = 0;

export function FTooltip(initial: FTooltipOptions): FTooltipHandle {
  const seq = ++tooltipSeq;
  const element = document.createElement('span');
  element.className = 'fc-tooltip';

  const surface = document.createElement('span');
  surface.className = 'fc-tooltip__surface';
  surface.id = `fc-tooltip-${seq}`;
  surface.setAttribute('role', 'tooltip');

  const host = document.createElement('span');
  host.className = 'fc-tooltip__host';
  host.setAttribute('role', 'none');

  element.append(surface, host);

  let state: FTooltipOptions & Required<Pick<FTooltipOptions, 'placement' | 'content'>> = {
    ...initial,
    placement: initial.placement ?? 'top',
    content: initial.content ?? null,
  };

  const linkDescribedBy = () => {
    for (const child of Array.from(host.children)) {
      if (!(child instanceof HTMLElement)) continue;
      const ids = (child.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      if (!ids.includes(surface.id)) ids.push(surface.id);
      child.setAttribute('aria-describedby', ids.join(' '));
    }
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
    linkDescribedBy();
  };

  apply(initial);

  return { element, update: apply };
}
