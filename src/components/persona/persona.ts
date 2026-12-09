// 人物卡。头像、名字、副标题、状态点。交互只靠原生 click 冒泡，不额外造事件。

export type FPersonaPresence = 'available' | 'busy' | 'away' | 'offline' | 'unknown' | 'none';

export interface FPersonaOptions {
  name: string;
  secondary?: string;
  /** 头像节点；不给就画名字首字兜底 */
  avatar?: Node | null;
  presence?: FPersonaPresence;
  size?: 'small' | 'medium' | 'large';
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

const initialsOf = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return '';
  if (/[\u4e00-\u9fa5]/.test(trimmed)) return trimmed.slice(-2);
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
};

export function FPersona(initial: FPersonaOptions): FPersonaHandle {
  const element = document.createElement('div');
  element.className = 'fc-persona';

  const avatarWrap = document.createElement('span');
  avatarWrap.className = 'fc-persona__avatar';
  avatarWrap.setAttribute('aria-hidden', 'true');
  const presenceDot = document.createElement('span');
  presenceDot.className = 'fc-persona__presence';
  avatarWrap.append(presenceDot);

  const text = document.createElement('span');
  text.className = 'fc-persona__text';
  const nameEl = document.createElement('span');
  nameEl.className = 'fc-persona__name';
  const secondaryEl = document.createElement('span');
  secondaryEl.className = 'fc-persona__secondary';
  text.append(nameEl, secondaryEl);

  element.append(avatarWrap, text);

  let state: FPersonaOptions & Required<Pick<FPersonaOptions, 'size' | 'presence' | 'interactive'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    presence: initial.presence ?? 'unknown',
    interactive: initial.interactive ?? false,
  };
  let avatar: Node | null = null;
  let avatarRendered = false;

  const apply = (patch: Partial<FPersonaOptions>) => {
    state = { ...state, ...patch };

    element.dataset.size = state.size;
    element.dataset.presence = state.presence;
    element.dataset.interactive = state.interactive ? 'true' : 'false';
    element.tabIndex = state.interactive ? 0 : -1;
    if (state.interactive) element.setAttribute('role', 'button');
    else element.removeAttribute('role');

    nameEl.textContent = state.name;
    secondaryEl.textContent = state.secondary ?? '';

    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');

    if (!avatarRendered || ('avatar' in patch && patch.avatar !== avatar)) {
      avatarRendered = true;
      for (const child of Array.from(avatarWrap.children)) {
        if (child !== presenceDot) child.remove();
      }
      if (patch.avatar) {
        avatarWrap.insertBefore(patch.avatar, presenceDot);
        avatar = patch.avatar;
      } else {
        const initials = document.createElement('span');
        initials.className = 'fc-persona__initials';
        initials.textContent = initialsOf(state.name);
        avatarWrap.insertBefore(initials, presenceDot);
        avatar = null;
      }
    }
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
