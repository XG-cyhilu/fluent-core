// 菜单 + 右键菜单。选中/勾选只抛事件，真实动作在外面接。
// 右键菜单自己管定位（纯 UI 状态），不做子菜单、不做动画排队。

import { h } from '../../core/dom';
import { createDismiss } from '../../core/dismiss';
import { icon } from '../../core/icon';
import { fLabel } from '../../core/labels';
import { createTypeahead } from '../../core/typeahead';

export type FMenuItemKind = 'item' | 'divider' | 'header';

export interface FMenuItem {
  id: string;
  label: string;
  kind?: FMenuItemKind;
  icon?: Node | null;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
}

export interface FMenuOptions {
  items: FMenuItem[];
  size?: 'small' | 'medium';
  ariaLabel?: string;
  /** 勾选项点一下就把 checked 取反再抛事件，省得外面自己算 */
  toggleChecked?: boolean;
}

export interface FMenuSelectDetail {
  id: string;
  checked: boolean;
}

export interface FMenuHandle {
  element: HTMLElement;
  update(patch: Partial<FMenuOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
}

const checkGlyph = (): SVGSVGElement =>
  icon(
    'M10.3 3.3a.9.9 0 0 0-1.3 0L5.3 7.1 3 4.7a.9.9 0 1 0-1.3 1.3l3 3a.9.9 0 0 0 1.3 0l4.4-4.4a.9.9 0 0 0 0-1.3z',
    12,
  );

/** 把一组 items 渲染进现有容器，菜单和右键菜单共用这套 DOM 结构。 */
function renderItems(
  container: HTMLElement,
  items: FMenuItem[],
  onSelect: (item: FMenuItem) => void,
): void {
  container.replaceChildren();
  let group = container;

  for (const item of items) {
    const kind = item.kind ?? 'item';

    if (kind === 'divider') {
      const line = h('div', 'fc-menu__divider');
      line.setAttribute('role', 'separator');
      group.append(line);
      continue;
    }

    if (kind === 'header') {
      const groupEl = h('div', 'fc-menu__group');
      groupEl.setAttribute('role', 'group');
      groupEl.setAttribute('aria-label', item.label);
      container.append(groupEl);
      group = groupEl;

      const header = h('div', 'fc-menu__header');
      header.setAttribute('role', 'presentation');
      header.setAttribute('aria-hidden', 'true');
      header.textContent = item.label;
      group.append(header);
      continue;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fc-menu__item';
    const checkable = item.checked !== undefined;
    button.setAttribute('role', checkable ? 'menuitemcheckbox' : 'menuitem');
    if (checkable) button.setAttribute('aria-checked', item.checked ? 'true' : 'false');
    button.disabled = !!item.disabled;
    button.dataset.id = item.id;

    const iconWrap = h('span', 'fc-menu__icon');
    if (item.icon) iconWrap.append(item.icon);

    const label = h('span', 'fc-menu__label');
    label.textContent = item.label;

    const shortcut = h('span', 'fc-menu__shortcut');
    shortcut.textContent = item.shortcut ?? '';
    shortcut.hidden = !item.shortcut;

    const check = h('span', 'fc-menu__check');
    check.dataset.checked = item.checked ? 'true' : 'false';
    check.append(checkGlyph());

    button.append(iconWrap, label, shortcut, check);
    button.addEventListener('click', () => {
      if (item.disabled) return;
      onSelect(item);
    });
    group.append(button);
  }
}

/** 菜单键盘导航：只在启用的 menuitem 之间移动焦点。 */
function menuKeydown(container: HTMLElement, event: KeyboardEvent): boolean {
  const items = Array.from(container.querySelectorAll<HTMLButtonElement>('.fc-menu__item')).filter(
    (item) => !item.disabled,
  );
  if (!items.length) return false;
  const current = items.indexOf(document.activeElement as HTMLButtonElement);
  let next = current;
  switch (event.key) {
    case 'ArrowDown':
      next = current < 0 ? 0 : (current + 1) % items.length;
      break;
    case 'ArrowUp':
      next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = items.length - 1;
      break;
    default:
      return false;
  }
  event.preventDefault();
  items[next].focus();
  return true;
}

/** 首字母/前缀跳转，300ms 内累积。 */
function createMenuTypeahead(container: HTMLElement) {
  const items = () => Array.from(container.querySelectorAll<HTMLButtonElement>('.fc-menu__item')).filter((item) => !item.disabled);
  const index = () => items().indexOf(document.activeElement as HTMLButtonElement);
  return createTypeahead(
    items,
    (item) => (item.textContent ?? '').trim(),
    (item) => item.focus(),
    index,
  );
}

export function FMenu(initial: FMenuOptions): FMenuHandle {
  const element = h('div', 'fc-menu');
  element.setAttribute('role', 'menu');

  let state: FMenuOptions & Required<Pick<FMenuOptions, 'size' | 'toggleChecked'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    toggleChecked: initial.toggleChecked ?? false,
  };

  const apply = (patch: Partial<FMenuOptions>) => {
    const activeId =
      element.contains(document.activeElement) && document.activeElement instanceof HTMLElement
        ? document.activeElement.dataset.id
        : undefined;
    state = { ...state, ...patch };
    element.dataset.size = state.size;
    element.setAttribute('aria-label', fLabel('menu', state.ariaLabel));

    renderItems(element, state.items, (item) => {
      const checked = state.toggleChecked && item.checked !== undefined ? !item.checked : !!item.checked;
      element.dispatchEvent(
        new CustomEvent<FMenuSelectDetail>('select', { detail: { id: item.id, checked }, bubbles: true }),
      );
    });

    if (activeId) {
      element.querySelector<HTMLButtonElement>(`.fc-menu__item[data-id="${activeId}"]`)?.focus();
    }
  };

  apply(initial);

  const typeahead = createMenuTypeahead(element);
  element.addEventListener('keydown', (event) => {
    if (menuKeydown(element, event)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      element.dispatchEvent(new CustomEvent('close', { bubbles: true }));
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }
    if (!event.altKey && !event.ctrlKey && !event.metaKey) typeahead(event.key);
  });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => element.querySelector<HTMLButtonElement>('.fc-menu__item')?.focus(),
  };
}

export interface FContextMenuOptions extends FMenuOptions {
  /** 右键点在什么上 */
  content: Node | Node[] | null;
}

export interface FContextMenuHandle {
  element: HTMLElement;
  update(patch: Partial<FContextMenuOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  openAt(x: number, y: number): void;
  close(): void;
}

export function FContextMenu(initial: FContextMenuOptions): FContextMenuHandle {
  const element = h('span', 'fc-context-menu__host');

  const host = document.createElement('span');
  element.append(host);

  const menu = h('div', 'fc-menu fc-context-menu');
  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  document.body.append(menu);

  let restoreTarget: HTMLElement | null = null;
  let state: FContextMenuOptions & Required<Pick<FContextMenuOptions, 'size' | 'toggleChecked'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    toggleChecked: initial.toggleChecked ?? false,
  };

  const close = () => {
    if (menu.hidden) return;
    const hadFocus = menu.contains(document.activeElement);
    menu.hidden = true;
    dismiss.stop();
    if (hadFocus && restoreTarget) restoreTarget.focus();
  };

  const dismiss = createDismiss({
    element: menu,
    onOutside: close,
    onEscape: close,
    onViewportChange: close,
  });

  const render = () => {
    menu.dataset.size = state.size;
    menu.setAttribute('aria-label', fLabel('contextMenu', state.ariaLabel));

    renderItems(menu, state.items, (item) => {
      const checked = state.toggleChecked && item.checked !== undefined ? !item.checked : !!item.checked;
      element.dispatchEvent(
        new CustomEvent<FMenuSelectDetail>('select', { detail: { id: item.id, checked }, bubbles: true }),
      );
      close();
    });
  };

  const openAt = (x: number, y: number) => {
    restoreTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    render();
    menu.hidden = false;
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;

    const rect = menu.getBoundingClientRect();
    const margin = 8;
    if (rect.right > window.innerWidth - margin) {
      menu.style.left = `${Math.max(margin, window.innerWidth - rect.width - margin)}px`;
    }
    if (rect.bottom > window.innerHeight - margin) {
      menu.style.top = `${Math.max(margin, window.innerHeight - rect.height - margin)}px`;
    }

    menu.querySelector<HTMLButtonElement>('.fc-menu__item:not(:disabled)')?.focus();
    dismiss.start();
  };

  const typeahead = createMenuTypeahead(menu);
  menu.addEventListener('keydown', (event) => {
    if (menuKeydown(menu, event)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (!event.altKey && !event.ctrlKey && !event.metaKey) typeahead(event.key);
  });

  element.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  });

  const apply = (patch: Partial<FContextMenuOptions>) => {
    state = { ...state, ...patch };

    if ('content' in patch) {
      host.replaceChildren();
      if (Array.isArray(patch.content)) host.append(...patch.content);
      else if (patch.content) host.append(patch.content);
    }

    if ('items' in patch) {
      render();
      if (!menu.hidden) {
        // 打开状态下换数据，位置要重新夹一下
        openAt(parseFloat(menu.style.left || '0'), parseFloat(menu.style.top || '0'));
      }
    }
  };

  apply({ content: initial.content });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    openAt,
    close,
  };
}
