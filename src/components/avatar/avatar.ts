// 头像 + 头像组。名字转首字是纯显示逻辑，不碰业务。

export type FAvatarSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface FAvatarOptions {
  name?: string;
  /** 有图就显示图，加载失败自动回落到首字 */
  image?: string | null;
  size?: FAvatarSize;
  shape?: 'circular' | 'square';
  ariaLabel?: string;
}

export interface FAvatarHandle {
  element: HTMLElement;
  update(patch: Partial<FAvatarOptions>): void;
}

function initialsOf(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  // 中文取最后两字更像人名；英文取前两字母
  if (/[\u4e00-\u9fa5]/.test(trimmed)) return trimmed.slice(-2);
  return trimmed.slice(0, 2).toUpperCase();
}

export function FAvatar(initial: FAvatarOptions = {}): FAvatarHandle {
  const element = document.createElement('span');
  element.className = 'fc-avatar';

  const initials = document.createElement('span');
  initials.className = 'fc-avatar__initials';
  element.append(initials);

  let state: Required<Pick<FAvatarOptions, 'size' | 'shape'>> & FAvatarOptions = {
    size: 'medium',
    shape: 'circular',
    ...initial,
  };
  let image: HTMLImageElement | null = null;

  const showInitials = () => {
    image?.remove();
    image = null;
    element.replaceChildren(initials);
  };

  const apply = (patch: Partial<FAvatarOptions>) => {
    state = { ...state, ...patch };

    element.dataset.size = state.size;
    element.dataset.shape = state.shape;
    initials.textContent = initialsOf(state.name ?? '');

    if ('image' in patch) {
      if (patch.image) {
        const img = document.createElement('img');
        img.className = 'fc-avatar__image';
        img.alt = state.name ?? '';
        img.src = patch.image;
        img.addEventListener('error', showInitials, { once: true });
        element.replaceChildren(img);
        image = img;
      } else {
        showInitials();
      }
    }

    const name = state.ariaLabel ?? state.name;
    if (name) element.setAttribute('aria-label', name);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}

export interface FAvatarGroupHandle {
  element: HTMLElement;
  update(patch: { ariaLabel?: string }): void;
}

export function FAvatarGroup(initial: { ariaLabel?: string } = {}): FAvatarGroupHandle {
  const element = document.createElement('div');
  element.className = 'fc-avatar-group';
  element.setAttribute('role', 'group');

  const apply = (patch: { ariaLabel?: string }) => {
    if (patch.ariaLabel) element.setAttribute('aria-label', patch.ariaLabel);
    else element.removeAttribute('aria-label');
  };

  apply(initial);

  return { element, update: apply };
}
