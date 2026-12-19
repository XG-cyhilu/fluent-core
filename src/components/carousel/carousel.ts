// 轮播。一次一页，index 受控，上一页/下一页/圆点都只抛 change。

import { h } from '../../core/dom';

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

const SVG_NS = 'http://www.w3.org/2000/svg';

const chevron = (direction: 'prev' | 'next'): SVGSVGElement => {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', direction === 'prev' ? 'M12.5 3.5 6 10l6.5 6.5' : 'M7.5 3.5 14 10l-6.5 6.5');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
};

let uid = 0;

export function FCarousel(initial: FCarouselOptions): FCarouselHandle {
  const baseId = `fc-carousel-${++uid}`;
  const element = h('div', 'fc-carousel');
  element.setAttribute('role', 'region');
  element.setAttribute('aria-roledescription', 'carousel');

  const viewport = h('div', 'fc-carousel__viewport');
  const track = h('div', 'fc-carousel__track');
  viewport.append(track);

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'fc-carousel__nav fc-focusable';
  prevBtn.dataset.direction = 'prev';
  prevBtn.setAttribute('aria-label', '上一页');
  prevBtn.append(chevron('prev'));

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'fc-carousel__nav fc-focusable';
  nextBtn.dataset.direction = 'next';
  nextBtn.setAttribute('aria-label', '下一页');
  nextBtn.append(chevron('next'));

  const dots = h('div', 'fc-carousel__dots');
  dots.setAttribute('role', 'tablist');
  dots.setAttribute('aria-label', '轮播导航');

  element.append(viewport, dots, prevBtn, nextBtn);

  let state: FCarouselOptions & Required<Pick<FCarouselOptions, 'index' | 'showArrows' | 'showDots'>> = {
    ...initial,
    items: initial.items ?? [],
    index: initial.index ?? 0,
    showArrows: initial.showArrows ?? true,
    showDots: initial.showDots ?? true,
  };

  let slides: HTMLElement[] = [];
  let dotEls: HTMLButtonElement[] = [];

  const go = (index: number) => {
    const count = state.items.length;
    if (count === 0) return;
    const next = Math.min(count - 1, Math.max(0, index));
    if (next === state.index) return;
    element.dispatchEvent(new CustomEvent('change', { detail: { index: next }, bubbles: true }));
  };

  const sync = () => {
    const count = state.items.length;
    const index = count === 0 ? 0 : Math.min(count - 1, Math.max(0, Math.trunc(state.index) || 0));
    state.index = index;

    track.style.transform = count === 0 ? '' : `translateX(-${index * 100}%)`;
    prevBtn.hidden = !state.showArrows;
    nextBtn.hidden = !state.showArrows;
    dots.hidden = !state.showDots;
    prevBtn.disabled = count === 0 || index <= 0;
    nextBtn.disabled = count === 0 || index >= count - 1;
    if (state.ariaLabel) element.setAttribute('aria-label', state.ariaLabel);
    else element.removeAttribute('aria-label');

    if (dotEls.length !== count) {
      dotEls = [];
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'fc-carousel__dot fc-focusable';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `第 ${i + 1} 页`);
        dot.addEventListener('click', () => go(i));
        dotEls.push(dot);
        frag.append(dot);
      }
      dots.replaceChildren(frag);
    }

    for (let i = 0; i < count; i += 1) {
      const dot = dotEls[i];
      const selected = i === index;
      dot.dataset.selected = selected ? 'true' : 'false';
      dot.setAttribute('aria-selected', selected ? 'true' : 'false');
      dot.tabIndex = selected ? 0 : -1;
      if (slides[i]) dot.setAttribute('aria-controls', slides[i].id);
      else dot.removeAttribute('aria-controls');
    }

    for (let i = 0; i < slides.length; i += 1) {
      const slide = slides[i];
      const active = i === index;
      slide.toggleAttribute('inert', !active);
      if (active) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    }
  };

  const render = () => {
    track.dataset.instant = 'true';
    slides = state.items.map((item, i) => {
      const slide = h('div', 'fc-carousel__slide');
      slide.id = `${baseId}-slide-${i}`;
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `第 ${i + 1} 张，共 ${state.items.length} 张`);
      slide.append(item);
      return slide;
    });
    track.replaceChildren(...slides);
    sync();
    void track.offsetWidth;
    delete track.dataset.instant;
  };

  dots.addEventListener('keydown', (event) => {
    const count = state.items.length;
    if (count === 0) return;
    let next = state.index;
    if (event.key === 'ArrowLeft') next = Math.max(0, state.index - 1);
    else if (event.key === 'ArrowRight') next = Math.min(count - 1, state.index + 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    if (next === state.index) return;
    dotEls[next]?.focus();
    go(next);
  });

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