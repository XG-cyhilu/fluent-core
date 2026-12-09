// 人物卡。对照官方 react-persona：6 档尺寸、4 行文字、文字在头像后/前/下、
// 头像尺寸 20/28/32/36/40/56，状态徽标尺寸跟官方 PresenceBadge 对齐。
// 官方 Persona 不自己管交互（外层套 click 即可），这里保留一个可选的 interactive 只管键盘与光标。

export type FPersonaSize = 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge';
export type FPersonaPresence =
  | 'available'
  | 'busy'
  | 'away'
  | 'offline'
  | 'unknown'
  | 'out-of-office'
  | 'none';

export interface FPersonaOptions {
  name: string;
  primaryText?: string;
  secondaryText?: string;
  tertiaryText?: string;
  quaternaryText?: string;
  /** 头像节点；不给就画名字首字兜底 */
  avatar?: Node | null;
  /** 状态徽标；presenceOnly 为 true 时只显示徽标 */
  presence?: FPersonaPresence;
  presenceOnly?: boolean;
  size?: FPersonaSize;
  textPosition?: 'after' | 'before' | 'below';
  textAlignment?: 'start' | 'center';
  interactive?: boolean;
  ariaLabel?: string;
}

export interface FPersonaHandle {
  element: HTMLElement;
  update(patch: Partial<FPersonaOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

/** 官方 Avatar 尺寸档 → Persona 尺寸 */
const AVATAR_SIZE: Record<FPersonaSize, number> = {
  'extra-small': 20,
  small: 28,
  medium: 32,
  large: 36,
  'extra-large': 40,
  huge: 56,
};

/** 官方 PresenceBadge 尺寸档（tiny 6 / extra-small 10 / small 16 / medium 20 / large 24） */
const PRESENCE_SIZE: Record<FPersonaSize, number> = {
  'extra-small': 6,
  small: 10,
  medium: 16,
  large: 20,
  'extra-large': 24,
  huge: 24,
};

const initialsOf = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return '';
  if (/[\u4e00-\u9fa5]/.test(trimmed)) return trimmed.slice(-2);
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/** 状态徽标里的白色小图标，路径按官方 Presence 图标的形状简写 */
const presenceGlyph = (presence: FPersonaPresence): SVGElement | null => {
  if (presence === 'none') return null;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');

  const stroke = (d: string) => {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    svg.append(path);
  };

  switch (presence) {
    case 'available':
      stroke('M3.5 8.5 L6.5 11.5 L12.5 4.5');
      break;
    case 'busy':
      stroke('M4.5 4.5 L11.5 11.5');
      stroke('M11.5 4.5 L4.5 11.5');
      break;
    case 'away': {
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', '8');
      circle.setAttribute('cy', '8');
      circle.setAttribute('r', '5.5');
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', 'currentColor');
      circle.setAttribute('stroke-width', '1.6');
      svg.append(circle);
      stroke('M8 4.5 V8.4 L10.6 9.8');
      break;
    }
    case 'out-of-office':
      stroke('M4 4.5 H12 M4 11.5 H12 M8 4.5 V11.5');
      break;
    case 'offline':
      stroke('M4.5 8 H11.5');
      break;
    default: {
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', '8');
      text.setAttribute('y', '12.5');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '12');
      text.setAttribute('font-weight', '600');
      text.setAttribute('fill', 'currentColor');
      text.textContent = '?';
      svg.append(text);
    }
  }

  return svg;
};

export function FPersona(initial: FPersonaOptions): FPersonaHandle {
  const element = document.createElement('div');
  element.className = 'fc-persona';

  const avatarWrap = document.createElement('span');
  avatarWrap.className = 'fc-persona__avatar';
  const media = document.createElement('span');
  media.className = 'fc-persona__media';

  const presenceBadge = document.createElement('span');
  presenceBadge.className = 'fc-persona__presence';
  const presenceGlyphWrap = document.createElement('span');
  presenceGlyphWrap.className = 'fc-persona__presence-glyph';

  const presenceOnlyBadge = document.createElement('span');
  presenceOnlyBadge.className = 'fc-persona__presence fc-persona__presence-standalone';
  avatarWrap.append(presenceBadge);

  const text = document.createElement('span');
  text.className = 'fc-persona__text';

  const lines: Array<{ el: HTMLSpanElement; key: 'primaryText' | 'secondaryText' | 'tertiaryText' | 'quaternaryText' }> = [
    { el: document.createElement('span'), key: 'primaryText' },
    { el: document.createElement('span'), key: 'secondaryText' },
    { el: document.createElement('span'), key: 'tertiaryText' },
    { el: document.createElement('span'), key: 'quaternaryText' },
  ];
  for (const { el, key } of lines) {
    el.className = `fc-persona__text-line fc-persona__${key}`;
  }
  text.append(...lines.map((line) => line.el));
  media.append(text);

  element.append(avatarWrap, presenceOnlyBadge, media);

  let state: FPersonaOptions &
    Required<Pick<FPersonaOptions, 'size' | 'presence' | 'presenceOnly' | 'textPosition' | 'textAlignment' | 'interactive'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    presence: initial.presence ?? 'none',
    presenceOnly: initial.presenceOnly ?? false,
    textPosition: initial.textPosition ?? 'after',
    textAlignment: initial.textAlignment ?? 'start',
    interactive: initial.interactive ?? false,
  };
  let avatar: Node | null = null;
  let avatarRendered = false;

  const applyPresence = () => {
    const shown = state.presence !== 'none';
    const badgeSize = PRESENCE_SIZE[state.size];
    presenceBadge.hidden = !shown || state.presenceOnly;
    presenceOnlyBadge.hidden = !shown || !state.presenceOnly;
    element.dataset.presence = state.presence;

    for (const badge of [presenceBadge, presenceOnlyBadge]) {
      badge.style.width = `${badgeSize}px`;
      badge.style.height = `${badgeSize}px`;
      badge.toggleAttribute('data-compact', badgeSize <= 10);
    }

    presenceGlyphWrap.replaceChildren();
    const glyph = presenceGlyph(state.presence);
    if (glyph) presenceGlyphWrap.append(glyph);
    presenceOnlyBadge.replaceChildren();
    const standaloneGlyph = presenceGlyph(state.presence);
    if (standaloneGlyph) presenceOnlyBadge.append(standaloneGlyph);
  };

  const apply = (patch: Partial<FPersonaOptions>) => {
    state = { ...state, ...patch };

    element.dataset.size = state.size;
    element.dataset.textPosition = state.textPosition;
    element.dataset.textAlignment = state.textAlignment;
    element.dataset.interactive = state.interactive ? 'true' : 'false';
    element.tabIndex = state.interactive ? 0 : -1;
    if (state.interactive) element.setAttribute('role', 'button');
    else element.removeAttribute('role');

    const avatarSize = AVATAR_SIZE[state.size];
    avatarWrap.style.width = `${avatarSize}px`;
    avatarWrap.style.height = `${avatarSize}px`;

    const label = state.ariaLabel ?? state.name;
    if (label) element.setAttribute('aria-label', label);

    lines[0].el.textContent = state.primaryText ?? state.name;
    lines[1].el.textContent = state.secondaryText ?? '';
    lines[2].el.textContent = state.tertiaryText ?? '';
    lines[3].el.textContent = state.quaternaryText ?? '';

    if (!avatarRendered || ('avatar' in patch && patch.avatar !== avatar)) {
      avatarRendered = true;
      for (const child of Array.from(avatarWrap.children)) {
        if (child !== presenceBadge) child.remove();
      }
      if (patch.avatar) {
        avatarWrap.insertBefore(patch.avatar, presenceBadge);
        avatar = patch.avatar;
      } else {
        const initials = document.createElement('span');
        initials.className = 'fc-persona__initials';
        initials.textContent = initialsOf(state.name);
        avatarWrap.insertBefore(initials, presenceBadge);
        avatar = null;
      }
    }

    avatarWrap.hidden = state.presenceOnly;
    presenceBadge.append(presenceGlyphWrap);
    applyPresence();
  };

  apply(initial);

  element.addEventListener('keydown', (event) => {
    if (!state.interactive) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    element.click();
  });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
