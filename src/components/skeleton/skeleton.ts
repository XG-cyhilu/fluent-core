// 骨架屏。variant=text 时按 lines 出多行，最后一行自动短一截；circle / rect 单块。

export type FSkeletonVariant = 'text' | 'rect' | 'circle';

export interface FSkeletonOptions {
  variant?: FSkeletonVariant;
  /** text 的行数 */
  lines?: number;
  /** 数字按 px，字符串原样 */
  width?: number | string;
  height?: number | string;
  animated?: boolean;
}

export interface FSkeletonHandle {
  element: HTMLElement;
  update(patch: Partial<FSkeletonOptions>): void;
}

const toLength = (value: number | string | undefined): string | null => {
  if (value === undefined) return null;
  return typeof value === 'number' ? `${value}px` : value;
};

export function FSkeleton(initial: FSkeletonOptions = {}): FSkeletonHandle {
  const element = document.createElement('div');
  element.className = 'fc-skeleton';
  element.setAttribute('aria-hidden', 'true');

  let state: Required<Pick<FSkeletonOptions, 'variant' | 'lines' | 'animated'>> & FSkeletonOptions = {
    variant: 'text',
    lines: 3,
    animated: true,
    ...initial,
  };

  const apply = (patch: Partial<FSkeletonOptions>) => {
    state = { ...state, ...patch };
    element.dataset.variant = state.variant;
    element.dataset.animated = state.animated ? 'true' : 'false';

    element.replaceChildren();

    const count = state.variant === 'text' ? Math.max(1, state.lines) : 1;
    for (let i = 0; i < count; i += 1) {
      const bar = document.createElement('div');
      bar.className = 'fc-skeleton__bar';

      if (state.variant === 'circle') {
        const size = toLength(state.width) ?? toLength(state.height) ?? '40px';
        bar.style.setProperty('--fc-skeletonWidth', size);
        bar.style.setProperty('--fc-skeletonHeight', size);
        bar.style.width = size;
        bar.style.flex = 'none';
      } else {
        const width = toLength(state.width);
        if (width) bar.style.setProperty('--fc-skeletonWidth', width);
        const height = toLength(state.height);
        if (height) bar.style.setProperty('--fc-skeletonHeight', height);
      }

      element.append(bar);
    }
  };

  apply(initial);

  return { element, update: apply };
}
