// 前缀 typeahead：300ms 内连续输入的字符累积，命中第一个以该前缀开头的项。

export const TYPEAHEAD_TIMEOUT = 300;

export function createTypeahead<T>(
  getItems: () => T[],
  getLabel: (item: T) => string,
  onMatch: (item: T) => void,
  getStartIndex: () => number = () => -1,
): (key: string) => boolean {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;

  return (key: string): boolean => {
    if (key.length !== 1 || key === ' ') return false;
    buffer += key.toLocaleLowerCase();
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      buffer = '';
    }, TYPEAHEAD_TIMEOUT);

    const items = getItems();
    if (!items.length) return false;
    const start = getStartIndex();
    const ordered = start >= 0 ? [...items.slice(start + 1), ...items.slice(0, start + 1)] : items;
    const hit = ordered.find((item) => getLabel(item).toLocaleLowerCase().startsWith(buffer));
    if (!hit) return false;
    onMatch(hit);
    return true;
  };
}
