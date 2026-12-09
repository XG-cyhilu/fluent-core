// 日历 + 日期选择器。日历自己管视图月（纯 UI），选中值受控；
// 日期选择器只提供框和弹层，日历节点由外面塞进 content。

export interface FCalendarOptions {
  /** 'YYYY-MM-DD' */
  value?: string;
  /** 初始视图月 'YYYY-MM'，不给就从 value 或今天推 */
  month?: string;
  ariaLabel?: string;
}

export interface FCalendarHandle {
  element: HTMLElement;
  update(patch: Partial<FCalendarOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const pad2 = (value: number): string => String(value).padStart(2, '0');

const dateString = (year: number, month: number, day: number): string =>
  `${year}-${pad2(month)}-${pad2(day)}`;

const parseMonth = (text: string | undefined): { year: number; month: number } | null => {
  if (!text) return null;
  const match = /^(\d{4})-(\d{2})/.exec(text);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) };
};

const arrow = (direction: 'prev' | 'next'): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 10 10');
  svg.setAttribute('width', '10');
  svg.setAttribute('height', '10');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', direction === 'prev' ? 'M7 1l-4 4 4 4z' : 'M3 1l4 4-4 4z');
  svg.append(path);
  return svg;
};

export function FCalendar(initial: FCalendarOptions = {}): FCalendarHandle {
  const element = document.createElement('div');
  element.className = 'fc-calendar';
  element.setAttribute('role', 'dialog');

  const header = document.createElement('div');
  header.className = 'fc-calendar__header';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'fc-calendar__nav';
  prevBtn.setAttribute('aria-label', '上个月');
  prevBtn.append(arrow('prev'));

  const title = document.createElement('div');
  title.className = 'fc-calendar__title';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'fc-calendar__nav';
  nextBtn.setAttribute('aria-label', '下个月');
  nextBtn.append(arrow('next'));

  header.append(prevBtn, title, nextBtn);

  const weekdays = document.createElement('div');
  weekdays.className = 'fc-calendar__weekdays';
  for (const label of ['日', '一', '二', '三', '四', '五', '六']) {
    const cell = document.createElement('span');
    cell.className = 'fc-calendar__weekday';
    cell.textContent = label;
    weekdays.append(cell);
  }

  const grid = document.createElement('div');
  grid.className = 'fc-calendar__grid';

  element.append(header, weekdays, grid);

  const now = new Date();
  let state: FCalendarOptions & Required<Pick<FCalendarOptions, 'value'>> = {
    ...initial,
    value: initial.value ?? '',
  };
  let view = parseMonth(initial.month) ??
    parseMonth(initial.value) ?? { year: now.getFullYear(), month: now.getMonth() + 1 };

  const todayStr = dateString(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const render = () => {
    title.textContent = `${view.year}年${view.month}月`;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);

    grid.replaceChildren();

    const firstWeekday = new Date(view.year, view.month - 1, 1).getDay();
    const daysInMonth = new Date(view.year, view.month, 0).getDate();

    for (let i = 0; i < firstWeekday; i += 1) {
      const blank = document.createElement('span');
      blank.className = 'fc-calendar__empty';
      grid.append(blank);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = dateString(view.year, view.month, day);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'fc-calendar__day';
      cell.textContent = String(day);
      cell.dataset.date = date;
      cell.dataset.today = date === todayStr ? 'true' : 'false';
      cell.dataset.selected = date === state.value ? 'true' : 'false';
      cell.setAttribute('aria-label', `${view.year}年${view.month}月${day}日`);
      cell.setAttribute('aria-selected', date === state.value ? 'true' : 'false');

      cell.addEventListener('click', () => {
        state = { ...state, value: date };
        render();
        element.dispatchEvent(new CustomEvent('select', { detail: { date }, bubbles: true }));
      });

      grid.append(cell);
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(view.year, view.month - 1 + delta, 1);
    view = { year: next.getFullYear(), month: next.getMonth() + 1 };
    render();
    element.dispatchEvent(
      new CustomEvent('month-change', {
        detail: { month: `${view.year}-${pad2(view.month)}` },
        bubbles: true,
      }),
    );
  };

  prevBtn.addEventListener('click', () => shiftMonth(-1));
  nextBtn.addEventListener('click', () => shiftMonth(1));

  const apply = (patch: Partial<FCalendarOptions>) => {
    const monthPatch = 'month' in patch;
    state = { ...state, ...patch };
    const parsed = parseMonth(state.month) ?? parseMonth(state.value);
    if (monthPatch && parsed) view = parsed;
    render();
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}

export type FDatePickerSize = 'small' | 'medium' | 'large';

export interface FDatePickerOptions {
  value?: string;
  placeholder?: string;
  size?: FDatePickerSize;
  disabled?: boolean;
  open?: boolean;
  /** 弹层里的内容，一般放 FCalendar().element */
  content?: Node | null;
  ariaLabel?: string;
}

export interface FDatePickerHandle {
  element: HTMLElement;
  update(patch: Partial<FDatePickerOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  focus(): void;
  close(): void;
}

const calendarGlyph = (): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M5 1a1 1 0 0 1 1 1v1h4V2a1 1 0 0 1 2 0v1h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1zm8 5H3v7h10V6z',
  );
  svg.append(path);
  return svg;
};

export function FDatePicker(initial: FDatePickerOptions = {}): FDatePickerHandle {
  const element = document.createElement('div');
  element.className = 'fc-date-picker';
  element.dataset.open = initial.open ? 'true' : 'false';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'fc-date-picker__trigger fc-focusable';

  const valueEl = document.createElement('span');
  valueEl.className = 'fc-date-picker__value';
  const icon = document.createElement('span');
  icon.className = 'fc-date-picker__icon';
  icon.append(calendarGlyph());
  trigger.append(valueEl, icon);

  const popup = document.createElement('div');
  popup.className = 'fc-date-picker__popup';

  element.append(trigger, popup);

  let state: FDatePickerOptions & Required<Pick<FDatePickerOptions, 'size' | 'disabled' | 'open'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    disabled: initial.disabled ?? false,
    open: initial.open ?? false,
  };
  let open = state.open;

  const onOutside = (event: PointerEvent) => {
    if (element.contains(event.target as Node)) return;
    setOpen(false);
    element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    setOpen(false);
    element.dispatchEvent(new CustomEvent('dismiss', { bubbles: true }));
  };

  const setOpen = (next: boolean) => {
    if (open === next) return;
    open = next;
    element.dataset.open = open ? 'true' : 'false';
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      document.addEventListener('pointerdown', onOutside, true);
      document.addEventListener('keydown', onKey, true);
    } else {
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('keydown', onKey, true);
    }
    element.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));
  };

  trigger.addEventListener('click', () => {
    if (state.disabled) return;
    setOpen(!open);
  });

  const apply = (patch: Partial<FDatePickerOptions>) => {
    state = { ...state, ...patch };

    element.dataset.size = state.size;
    trigger.disabled = !!state.disabled;
    valueEl.textContent = state.value ?? state.placeholder ?? '';
    valueEl.dataset.placeholder = state.value ? 'false' : 'true';
    if (state.ariaLabel) trigger.setAttribute('aria-label', state.ariaLabel);
    else trigger.removeAttribute('aria-label');

    if ('content' in patch) {
      popup.replaceChildren();
      if (patch.content) popup.append(patch.content);
    }

    if ('open' in patch) setOpen(!!state.open);
  };

  apply({ content: initial.content });

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
    focus: () => trigger.focus(),
    close: () => setOpen(false),
  };
}
