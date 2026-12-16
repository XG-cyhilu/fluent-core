// 建元素小帮手：省掉「createElement + 赋 className」两行样板。
// 返回类型按标签推出来，h('button', ...) 拿到的就是 HTMLButtonElement。

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}