// 轮播。一次一页，index 受控，上一页/下一页/圆点都只抛 change。

export interface FCarouselOptions {
  items: Node[];
  index?: number;
  ariaLabel?: string;
  showArrows?: boolean;
  showDots?: boolean;
}

export interface FCarouselHandle {
  element: HTMLElement;
  update(patch: Partial<FCarouselOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const arrow = (direction: 'prev' | 'next'): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', direction === 'prev' ? 'M8 1l-5 5 5 5z' : 'M4 1l5 5-5 5z');
  svg.append(path);
  return svg;
};

export function FCarousel(initial: FCarouselOptions): FCarouselHandle {
  const element = document.createElement('div');
  element.className = 'fc-carousel';
  element.setAttribute('role', 'region');

  const viewport = document.createElement('div');
  viewport.className = 'fc-carousel__viewport';
  const track = document.createElement('div');
  track.className = 'fc-carousel__track';
  viewport.append(track);

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'fc-carousel__nav';
  prevBtn.dataset.direction = 'prev';
  prevBtn.setAttribute('aria-label', '上一页');
  prevBtn.append(arrow('prev'));

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'fc-carousel__nav';
  nextBtn.dataset.direction = 'next';
  nextBtn.setAttribute('aria-label', '下一页');
  nextBtn.append(arrow('next'));

  const dots = document.createElement('div');
  dots.className = 'fc-carousel__dots';

  element.append(viewport, dots, prevBtn, nextBtn);

  let state: FCarouselOptions & Required<Pick<FCarouselOptions, 'index' | 'showArrows' | 'showDots'>> = {
    ...initial,
    index: initial.index ?? 0,
    showArrows: initial.showArrows ?? true,
    showDots: initial.showDots ?? true,
  };

  const go = (index: number) => {
    const count = state.items.length;
    if (count === 0) return;
    const next = Math.min(count - 1, Math.max(0, index));
    element.dispatchEvent(new CustomEvent('change', { detail: { index: next }, bubbles: true }));
  };

  const sync = () => {
    const count = state.items.length;
    const index = Math.min(count - 1, Math.max(0, state.index));

    track.style.transform = `translateX(-${index * 100}%)`;
    prevBtn.hidden = !state.showArrows;
    nextBtn.hidden = !state.showArrows;
    dots.hidden = !state.showDots;
    prevBtn.disabled = index <= 0;
    nextBtn.disabled = index >= count - 1;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');

    dots.replaceChildren();
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'fc-carousel__dot';
      dot.dataset.selected = i === index ? 'true' : 'false';
      dot.setAttribute('aria-label', `第 ${i + 1} 页`);
      dot.addEventListener('click', () => go(i));
      dots.append(dot);
    }
  };

  const render = () => {
    track.replaceChildren();
    for (const item of state.items) {
      const slide = document.createElement('div');
      slide.className = 'fc-carousel__slide';
      slide.append(item);
      track.append(slide);
    }
    sync();
  };

  const apply = (patch: Partial<FCarouselOptions>) => {
    const needsRender = 'items' in patch;
    state = { ...state, ...patch };
    if (needsRender) render();
    else sync();
  };

  prevBtn.addEventListener('click', () => go(state.index - 1));
  nextBtn.addEventListener('click', () => go(state.index + 1));

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
