// 弹层的「点外面 / Esc / 视口变化」收起逻辑。
// 组件开合是受控的，这里只管监听器：开时 start()，关时 stop()；重复 start 不会叠加监听。

export interface FDismissOptions {
  /** 视为「内部」的容器：点在它里面不算外面 */
  element: HTMLElement;
  onOutside?: () => void;
  onEscape?: () => void;
  /** 滚动或窗口尺寸变化时回调（比如右键菜单跟着收起、下拉跟着重新定位） */
  onViewportChange?: (event: Event) => void;
  /** 默认 true；键盘焦点在别处时也能第一时间收到 Esc */
  capture?: boolean;
}

export interface FDismissWatcher {
  start(): void;
  stop(): void;
}

export function createDismiss(options: FDismissOptions): FDismissWatcher {
  const capture = options.capture ?? true;
  let active = false;

  const onPointer = (event: PointerEvent) => {
    if (options.element.contains(event.target as Node)) return;
    options.onOutside?.();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') options.onEscape?.();
  };
  const onViewport = (event: Event) => options.onViewportChange?.(event);

  const start = () => {
    if (active) return;
    active = true;
    if (options.onOutside) document.addEventListener('pointerdown', onPointer, capture);
    if (options.onEscape) document.addEventListener('keydown', onKey, capture);
    if (options.onViewportChange) {
      window.addEventListener('scroll', onViewport, true);
      window.addEventListener('resize', onViewport);
    }
  };

  const stop = () => {
    if (!active) return;
    active = false;
    document.removeEventListener('pointerdown', onPointer, capture);
    document.removeEventListener('keydown', onKey, capture);
    window.removeEventListener('scroll', onViewport, true);
    window.removeEventListener('resize', onViewport);
  };

  return { start, stop };
}