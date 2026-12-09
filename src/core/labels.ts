// 全局可访问名配置。组件查找顺序：options 里的 ariaLabel → 这里 → 内置中文默认。

export interface FFluentLabels {
  dropdown: string;
  tablist: string;
  spinner: string;
  menu: string;
  contextMenu: string;
  panel: string;
  breadcrumb: string;
  search: string;
  close: string;
  dismiss: string;
  actions: string;
}

const DEFAULTS: FFluentLabels = {
  dropdown: '下拉框',
  tablist: '标签页',
  spinner: '加载中',
  menu: '菜单',
  contextMenu: '上下文菜单',
  panel: '面板',
  breadcrumb: '面包屑',
  search: '搜索',
  close: '关闭',
  dismiss: '关闭提示',
  actions: '操作',
};

let labels: FFluentLabels = { ...DEFAULTS };

/** 覆盖内置可访问名。只传要改的键，其余保持默认。 */
export function setFluentLabels(patch: Partial<FFluentLabels>): void {
  labels = { ...labels, ...patch };
}

/** 显式传入的名字优先；没传就用全局配置。 */
export function fLabel(key: keyof FFluentLabels, explicit?: string): string {
  const value = explicit?.trim();
  return value || labels[key];
}
