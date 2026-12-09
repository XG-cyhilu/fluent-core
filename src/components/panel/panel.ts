// 面板：dialog / drawer / sheet。开合由 open 控制，点关闭/遮罩只抛 dismiss，
// 真正关不关由使用方决定——这样才守得住「受控」。

export type FPanelVariant = 'dialog' | 'drawer' | 'sheet';
export type FPanelSide = 'start' | 'end';

export interface FPanelOptions {
  open?: boolean;
  title?: string;
  content?: Node | Node[] | null;
  footer?: Node | null;
  variant?: FPanelVariant;
  side?: FPanelSide;
  /** 右上角关闭按钮，默认有 */
  dismissible?: boolean;
}

export interface FPanelHandle {
  element: HTMLElement;
  update(patch: Partial<FPanelOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

function dismissIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M3.1 3.1a1 1 0 0 1 1.4 0L8 6.6l3.5-3.5a1 1 0 0 1 1.4 1.4L9.4 8l3.5 3.5a1 1 0 1 1-1.4 1.4L8 9.4l-3.5 3.5a1 1 0 1 1-1.4-1.4L6.6 8L3.1 4.5a1 1 0 0 1 0-1.4z');
  svg.append(path);
  return svg;
}

export function FPanel(initial: FPanelOptions = {}): FPanelHandle {
  const element = document.createElement('div');
  element.className = 'fc-panel';
  element.dataset.open = initial.open ? 'true' : 'false';
  element.dataset.variant = initial.variant ?? 'dialog';
  element.dataset.side = initial.side ?? 'end';

  const backdrop = document.createElement('div');
  backdrop.className = 'fc-panel__backdrop';

  const surface = document.createElement('div');
  surface.className = 'fc-panel__surface';
  surface.setAttribute('role', 'dialog');
  surface.setAttribute('aria-modal', 'true');

  const header = document.createElement('div');
  header.className = 'fc-panel__header';
  const titleEl = document.createElement('div');
  titleEl.className = 'fc-panel__title';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'fc-icon-btn fc-control';
  closeBtn.dataset.appearance = 'subtle';
  closeBtn.dataset.size = 'medium';
  closeBtn.setAttribute('aria-label', '关闭');
  const glyph = document.createElement('span');
  glyph.className = 'fc-icon-btn__glyph';
  glyph.append(dismissIcon());
  closeBtn.append(glyph);
  header.append(titleEl, closeBtn);

  const body = document.createElement('div');
  body.className = 'fc-panel__body';

  const footer = document.createElement('div');
  footer.className = 'fc-panel__footer';

  surface.append(header, body, footer);
  element.append(backdrop, surface);

  let state: Required<Pick<FPanelOptions, 'open' | 'variant' | 'side' | 'dismissible'>> & FPanelOptions = {
    open: false,
    variant: 'dialog',
    side: 'end',
    dismissible: true,
    ...initial,
  };

  const apply = (patch: Partial<FPanelOptions>) => {
    state = { ...state, ...patch };

    element.dataset.open = state.open ? 'true' : 'false';
    element.dataset.variant = state.variant;
    element.dataset.side = state.side;
    element.hidden = false;

    titleEl.textContent = state.title ?? '';
    closeBtn.hidden = !state.dismissible;

    const labelId = `${element.className}-label`;
    if (state.title) {
      titleEl.id = titleEl.id || labelId;
      surface.setAttribute('aria-labelledby', titleEl.id);
    } else {
      surface.removeAttribute('aria-labelledby');
    }

    if ('content' in patch) {
      body.replaceChildren();
      if (Array.isArray(patch.content)) body.append(...patch.content);
      else if (patch.content) body.append(patch.content);
    }
    if ('footer' in patch) {
      footer.replaceChildren();
      if (patch.footer) footer.append(patch.footer);
    }
  };

  const dismiss = () => {
    element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  };

  closeBtn.addEventListener('click', dismiss);
  backdrop.addEventListener('click', dismiss);

  apply({ content: initial.content, footer: initial.footer });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
