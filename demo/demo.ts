// 演示页：每个控件都在卡片里，顺带验证「十个控件同页零报错」和换肤只换 CSS。

import {
  FAccordion,
  FAvatar,
  FAvatarGroup,
  FBadge,
  FBreadcrumb,
  FButton,
  FCalendar,
  FCard,
  FCarousel,
  FCheckbox,
  FColorPicker,
  FContextMenu,
  FCounterBadge,
  FDatePicker,
  FDivider,
  FDropdown,
  FField,
  FIconButton,
  FInfoLabel,
  FList,
  FListItem,
  FMenu,
  FMessageBar,
  FPanel,
  FPersona,
  FPopover,
  FProgress,
  FRadioGroup,
  FSearchBox,
  FSkeleton,
  FSlider,
  FSpinButton,
  FSpinner,
  FSwatchPicker,
  FSwitch,
  FTable,
  FTablist,
  FTag,
  FTextField,
  FToast,
  FToolbar,
  FTooltip,
  type FluentSize,
} from '../src/index';

// ---- 图标：直接内联 SVG，不给库加图标依赖 ----
const svg = (path: string, size = 16): SVGSVGElement => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', '0 0 16 16');
  el.setAttribute('width', String(size));
  el.setAttribute('height', String(size));
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('fill', 'currentColor');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', path);
  el.append(p);
  return el;
};

const ICONS = {
  add: 'M8 2a1 1 0 0 1 1 1v4h4a1 1 0 0 1 0 2h-4v4a1 1 0 0 1-2 0v-4H3a1 1 0 0 1 0-2h4V3a1 1 0 0 1 1-1z',
  search:
    'M7 1.5a5.5 5.5 0 0 1 4.4 8.8l3 3a1 1 0 1 1-1.5 1.4l-3-3A5.5 5.5 0 1 1 7 1.5zm0 2a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z',
  settings:
    'M8 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6zm0-4a1 1 0 0 1 1 1v1.1l1 .4l.8-.8a1 1 0 0 1 1.4 1.4l-.8.8l.4 1h1.1a1 1 0 0 1 0 2h-1.1l-.4 1l.8.8a1 1 0 0 1-1.4 1.4l-.8-.8l-1 .4v1.1a1 1 0 0 1-2 0v-1.1l-1-.4l-.8.8a1 1 0 0 1-1.4-1.4l.8-.8l-.4-1H2a1 1 0 0 1 0-2h1.1l.4-1l-.8-.8a1 1 0 0 1 1.4-1.4l.8.8l1-.4V2a1 1 0 0 1 1-1z',
  doc: 'M4 1h5l4 4v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm4 1v4h4l-4-4z',
  folder:
    'M2 3a1 1 0 0 1 1-1h3l2 2h5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3z',
  sun: 'M8 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM8 0a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V1a1 1 0 0 1 1-1zm0 13a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1z',
  info: 'M8 1a7 7 0 1 0 0 14a7 7 0 0 0 0-14zm0 3.5a1 1 0 1 1 0 2a1 1 0 0 1-1-1a1 1 0 0 1 1-1zm-1 4a1 1 0 0 1 1 1v3a1 1 0 0 1-2 0v-3a1 1 0 0 1 1-1z',
  check: 'M8 1a7 7 0 1 0 0 14a7 7 0 0 0 0-14zm3.4 4.3a1 1 0 0 1 .2 1.4l-4 4.5a1 1 0 0 1-1.5 0l-2-2.3a1 1 0 0 1 1.5-1.3l1.2 1.4l3.3-3.7a1 1 0 0 1 1.3-.1z',
};

const toolbar = document.getElementById('toolbar')!;
const gallery = document.getElementById('gallery')!;

// 主题只改一个属性，TS 一行色值都没有
const themeParam = new URLSearchParams(location.search).get('theme');
if (themeParam === 'dark' || themeParam === 'light') {
  document.documentElement.dataset.theme = themeParam;
}

const row = (...children: (Node | string)[]): HTMLElement => {
  const el = document.createElement('div');
  el.className = 'demo-row';
  el.append(...children);
  return el;
};

const note = (text: string): HTMLElement => {
  const el = document.createElement('div');
  el.className = 'demo-note';
  el.textContent = text;
  return el;
};

const divider = (): HTMLElement => FDivider().element;

// ---------- 工具栏：主题切换 ----------
const themeBtn = FIconButton({
  label: '切换深浅主题',
  appearance: 'secondary',
  icon: svg(ICONS.sun),
});
themeBtn.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
});
toolbar.append(themeBtn.element, note('Tab 走一圈看焦点环，鼠标点击不亮'));

// ---------- 按钮 ----------
const btnPrimary = FButton({ label: '确定', appearance: 'primary' });
const btnSecondary = FButton({ label: '取消', appearance: 'secondary' });
const btnSubtle = FButton({ label: '次要操作', appearance: 'subtle' });
const btnOutline = FButton({ label: '描边', appearance: 'outline' });
const btnTransparent = FButton({ label: '透明', appearance: 'transparent' });
const btnIcon = FButton({ label: '新建', appearance: 'primary', icon: svg(ICONS.add) });
const btnToggle = FButton({ label: '已关注', appearance: 'toggle', selected: true, icon: svg(ICONS.check) });

btnToggle.addEventListener('click', () => {
  const next = !btnToggle.element.dataset.selected || btnToggle.element.dataset.selected === 'false';
  btnToggle.update({ selected: next });
});

const sizeBtn = (size: FluentSize): HTMLElement =>
  FButton({ label: size, appearance: 'secondary', size }).element;

const disabledBtn = FButton({ label: '禁用', appearance: 'primary', disabled: true });
const iconOnly = FIconButton({ label: '设置', icon: svg(ICONS.settings) });

const buttonCard = FCard({
  appearance: 'outline',
  content: [
    row(btnPrimary.element, btnSecondary.element, btnSubtle.element),
    row(btnOutline.element, btnTransparent.element, btnIcon.element, btnToggle.element),
    row(iconOnly.element, disabledBtn.element),
    note('小 / 中 / 大三档：高度、内边距、字号一起变'),
    row(sizeBtn('small'), sizeBtn('medium'), sizeBtn('large')),
  ],
});

// ---------- 表单 ----------
const tfName = FTextField({ placeholder: '用户名', value: '大肥鱼' });
tfName.addEventListener('input', () => {
  const control = tfName.control;
  tfName.update({ value: control.value });
});

const tfSearch = FTextField({ variant: 'search', placeholder: '搜索控件…', icon: svg(ICONS.search) });
const tfArea = FTextField({ variant: 'textarea', placeholder: '多行备注', rows: 3 });

const fieldCard = FCard({
  appearance: 'outline',
  content: [
    FField({ label: '用户名', required: true, content: tfName.element, hint: '受控：值靠 update 灌进来' }).element,
    FField({ label: '搜索', content: tfSearch.element }).element,
    FField({ label: '备注', content: tfArea.element }).element,
  ],
});

const sw = FSwitch({ checked: true, label: '开机自启' });
sw.addEventListener('change', (event) => {
  sw.update({ checked: (event as CustomEvent<{ checked: boolean }>).detail.checked });
});

const cb = FCheckbox({ checked: true, label: '记住这次选择' });
cb.addEventListener('change', () => {
  cb.update({ checked: cb.input.checked });
});

const cbMixed = FCheckbox({ indeterminate: true, label: '半选（部分应用）' });

const radio = FRadioGroup({
  options: [
    { value: 'light', label: '浅色' },
    { value: 'dark', label: '深色' },
    { value: 'system', label: '跟随系统' },
  ],
  value: 'system',
});
radio.addEventListener('change', () => {
  const checked = radio.element.querySelector<HTMLInputElement>('input:checked');
  if (checked) radio.update({ value: checked.value });
});

const slider = FSlider({ value: 40, showValue: true, ariaLabel: '音量' });

const dropdown = FDropdown({
  options: [
    { value: 'medium', label: '中号 · 32px' },
    { value: 'small', label: '小号 · 24px' },
    { value: 'large', label: '大号 · 40px' },
  ],
  value: 'medium',
  ariaLabel: '控件尺寸',
});
dropdown.addEventListener('change', (event) => {
  dropdown.update({ value: (event as CustomEvent<{ value: string }>).detail.value });
});

const formCard = FCard({
  appearance: 'outline',
  content: [
    row(sw.element),
    row(cb.element),
    row(cbMixed.element),
    divider(),
    radio.element,
    slider.element,
    FField({ label: '尺寸', content: dropdown.element }).element,
  ],
});

// ---------- 反馈 ----------
const progress = FProgress({ value: 0.62, thickness: 'medium', ariaLabel: '安装进度' });
const progressIndeterminate = FProgress({ indeterminate: true, ariaLabel: '正在准备' });
const spinner = FSpinner({ label: '正在加载…', size: 'small' });
const badgeBrand = FBadge({ text: '新版', appearance: 'brand' });
const badgeOutline = FBadge({ text: '预览', appearance: 'outline' });
const counter = FCounterBadge({ count: 128, max: 99 });

const toastSuccess = FToast({ title: '保存成功', text: '改动已在本地生效', intent: 'success', icon: svg(ICONS.check) });
const toastError = FToast({ title: '同步失败', text: '网络中断，稍后重试', intent: 'error', icon: svg(ICONS.info) });

const feedbackCard = FCard({
  appearance: 'outline',
  content: [
    progress.element,
    progressIndeterminate.element,
    row(spinner.element, badgeBrand.element, badgeOutline.element, counter.element),
    toastSuccess.element,
    toastError.element,
  ],
});

// ---------- 列表与导航 ----------
const tabsPanel = document.createElement('div');
tabsPanel.id = 'demo-tabs-panel';
tabsPanel.setAttribute('role', 'tabpanel');
tabsPanel.tabIndex = 0;

const tabs = FTablist({
  tabs: [
    { value: 'all', label: '全部' },
    { value: 'pinned', label: '置顶' },
    { value: 'archive', label: '归档', disabled: false },
  ],
  selected: 'all',
  panelId: tabsPanel.id,
  ariaLabel: '文件视图',
});
tabs.addEventListener('change', (event) => {
  tabs.update({ selected: (event as CustomEvent<{ value: string }>).detail.value });
  const active = tabs.element.querySelector<HTMLElement>('[aria-selected="true"]');
  if (active?.id) tabsPanel.setAttribute('aria-labelledby', active.id);
});

const list = FList({ gap: true });
const item1 = FListItem({
  primary: '控件规范',
  secondary: '上次修改 · 今天',
  icon: svg(ICONS.doc),
  selected: true,
  end: FBadge({ text: 'P0', appearance: 'subtle' }).element,
});
const item2 = FListItem({
  primary: 'tokens.css',
  secondary: '生成物，手改无效',
  icon: svg(ICONS.folder),
  end: FCounterBadge({ count: 12 }).element,
});
const item3 = FListItem({ primary: '已归档', secondary: '只读', icon: svg(ICONS.folder), disabled: true });
list.element.append(item1.element, item2.element, item3.element);

const avatar = FAvatar({ name: '大肥鱼' });
const avatarImage = FAvatar({ name: 'XG', image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#0f6cbd"/><text x="32" y="42" font-size="28" fill="#fff" text-anchor="middle" font-family="sans-serif">XG</text></svg>') });
const group = FAvatarGroup({ ariaLabel: '协作者' });
group.element.append(avatar.element, avatarImage.element, FAvatar({ name: '李雷', size: 'small' }).element);

const tooltip = FTooltip({ text: '刷新会丢掉未保存的改动', content: FButton({ label: '刷新', appearance: 'subtle', icon: svg(ICONS.sun) }).element });

tabsPanel.append(list.element);
const activeTab = tabs.element.querySelector<HTMLElement>('[aria-selected="true"]');
if (activeTab?.id) tabsPanel.setAttribute('aria-labelledby', activeTab.id);

const listCard = FCard({
  appearance: 'outline',
  content: [tabs.element, tabsPanel, row(group.element, tooltip.element)],
});

// ---------- 面板 ----------
const dialogPanel = FPanel({
  title: '删除这个控件？',
  content: note('删除后需要重新接入，tokens 和骨架都不受影响。'),
  footer: row(
    FButton({ label: '取消', appearance: 'secondary' }).element,
    FButton({ label: '删除', appearance: 'primary' }).element,
  ),
});
const drawerPanel = FPanel({
  variant: 'drawer',
  side: 'end',
  title: '组件详情',
  content: note('drawer 从右侧滑入，宽度 360。'),
});
const sheetPanel = FPanel({
  variant: 'sheet',
  title: '导出设置',
  content: note('sheet 从底部升起，最高 85vh。'),
});
document.body.append(dialogPanel.element, drawerPanel.element, sheetPanel.element);

for (const p of [dialogPanel, drawerPanel, sheetPanel]) {
  p.addEventListener('dismiss', () => p.update({ open: false }));
}

const openBtn = (label: string): HTMLElement => FButton({ label, appearance: 'secondary' }).element;

const dialogBtn = openBtn('对话框');
dialogBtn.addEventListener('click', () => dialogPanel.update({ open: true }));
const drawerBtn = openBtn('抽屉');
drawerBtn.addEventListener('click', () => drawerPanel.update({ open: true }));
const sheetBtn = openBtn('底部面板');
sheetBtn.addEventListener('click', () => sheetPanel.update({ open: true }));

const panelCard = FCard({
  appearance: 'outline',
  content: [row(dialogBtn, drawerBtn, sheetBtn), note('点遮罩或右上角关闭，只抛 dismiss，开合由外面决定。')],
});

// ---------- 表格 ----------
interface DemoRow {
  name: string;
  kind: string;
  size: number;
}

const demoRows: DemoRow[] = [
  { name: 'button', kind: 'components', size: 2 },
  { name: 'dropdown', kind: 'components', size: 2 },
  { name: 'panel', kind: 'components', size: 2 },
  { name: 'tokens.css', kind: 'tokens', size: 1 },
];

const toTableRows = (rows: DemoRow[]) =>
  rows.map((r) => ({ id: r.name, cells: { name: r.name, kind: r.kind, size: r.size } }));

let sortState: { key: string; direction: 'asc' | 'desc' } | null = { key: 'name', direction: 'asc' };

const sortRows = (rows: DemoRow[], sort: typeof sortState): DemoRow[] => {
  if (!sort) return rows.slice();
  const dir = sort.direction === 'asc' ? 1 : -1;
  return rows.slice().sort((a, b) => {
    const key = sort.key as keyof DemoRow;
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });
};

const table = FTable({
  columns: [
    { key: 'name', label: '控件', sortable: true },
    { key: 'kind', label: '目录', sortable: true },
    { key: 'size', label: '文件数', sortable: true, align: 'end', width: '88px' },
  ],
  rows: toTableRows(sortRows(demoRows, sortState)),
  sort: sortState,
  striped: true,
  ariaLabel: '控件清单',
});

table.addEventListener('sort-change', (event) => {
  const detail = (event as CustomEvent<{ key: string; direction: 'asc' | 'desc' | null }>).detail;
  sortState = detail.direction ? { key: detail.key, direction: detail.direction } : null;
  table.update({ sort: sortState, rows: toTableRows(sortRows(demoRows, sortState)) });
});

const tableCard = FCard({
  content: [table.element, note('排序只抛 sort-change，排好的数据再回灌；不做虚拟滚动。')],
});

// ---------- 步进 / 搜索 ----------
const spin = FSpinButton({ value: 24, min: 12, max: 96, step: 2, ariaLabel: '每行数量' });
const spinNote = note('值 24');
spin.addEventListener('change', (event) => {
  spinNote.textContent = `值 ${(event as CustomEvent<{ value: number }>).detail.value}`;
});

const search = FSearchBox({ placeholder: '搜索控件…' });
const searchNote = note('回车抛 search，点 × 抛 clear');
search.addEventListener('search', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail.value;
  searchNote.textContent = value ? `搜索：${value}` : '搜索：空';
});
search.addEventListener('clear', () => {
  searchNote.textContent = '已清空';
});

// ---------- 菜单 ----------
const menu = FMenu({
  toggleChecked: true,
  items: [
    { id: 'new', label: '新建控件', icon: svg(ICONS.add), shortcut: 'Ctrl+N' },
    { id: 'open', label: '打开项目', icon: svg(ICONS.folder) },
    { id: 'sep', label: '', kind: 'divider' },
    { id: 'dock', label: '固定到工具栏', checked: true },
    { id: 'legacy', label: '旧版主题', disabled: true },
  ],
  ariaLabel: '项目菜单',
});

const dropzone = document.createElement('div');
dropzone.textContent = '在这块区域右键';
Object.assign(dropzone.style, {
  padding: '16px',
  border: '1px dashed var(--colorNeutralStroke1)',
  borderRadius: 'var(--borderRadiusMedium)',
  color: 'var(--colorNeutralForeground3)',
  fontSize: 'var(--fontSizeBase200)',
  textAlign: 'center',
  cursor: 'default',
});

const contextMenu = FContextMenu({
  content: dropzone,
  items: [
    { id: 'copy', label: '复制', shortcut: 'Ctrl+C' },
    { id: 'rename', label: '重命名', shortcut: 'F2' },
    { id: 'sep', label: '', kind: 'divider' },
    { id: 'delete', label: '删除' },
  ],
});

const toolCard = FCard({
  content: [
    FField({ label: '每行数量', content: spin.element, hint: '步进按钮和手输都抛 change' }).element,
    spinNote,
    search.element,
    searchNote,
    divider(),
    menu.element,
    contextMenu.element,
  ],
});

// ---------- P1：路径 / 提示 / 标签 ----------
const breadcrumb = FBreadcrumb({
  items: [
    { label: 'fluent-core', href: '#', icon: svg(ICONS.folder) },
    { label: 'src', href: '#' },
    { label: 'components' },
    { label: 'button', current: true },
  ],
  ariaLabel: '当前位置',
});

const messageOk = FMessageBar({
  intent: 'success',
  title: '已保存',
  body: '改动写进了本次提交',
  icon: svg(ICONS.check),
});

const messageWarn = FMessageBar({
  intent: 'warning',
  title: '还有 3 个 TODO',
  body: '不确定的地方先补 TODO，再合也不迟',
});
messageWarn.addEventListener('dismiss', () => messageWarn.element.remove());

const tagPrimary = FTag({ text: 'P0', appearance: 'primary' });
const tagDismiss = FTag({ text: '可关闭', dismissible: true });
tagDismiss.addEventListener('dismiss', () => tagDismiss.element.remove());

const tagSelectable = FTag({ text: '可选中 · 未选', selected: false });
tagSelectable.addEventListener('change', (event) => {
  const selected = (event as CustomEvent<{ selected: boolean }>).detail.selected;
  tagSelectable.update({ selected, text: selected ? '可选中 · 已选' : '可选中 · 未选' });
});

const infoLabel = FInfoLabel({ text: '换肤只换 tokens.css，TS 一行不动', icon: svg(ICONS.info) });

const pathCard = FCard({
  content: [
    breadcrumb.element,
    messageOk.element,
    messageWarn.element,
    row(tagPrimary.element, tagDismiss.element, tagSelectable.element),
    infoLabel.element,
  ],
});

// ---------- P1：工具栏 / 浮层 / 骨架 ----------
const editorToolbar = FToolbar({
  ariaLabel: '编辑器工具栏',
  items: [
    FButton({ label: '新建', appearance: 'subtle', size: 'small', icon: svg(ICONS.add) }).element,
    FButton({ label: '打开', appearance: 'subtle', size: 'small', icon: svg(ICONS.folder) }).element,
    'divider',
    FButton({ label: '设置', appearance: 'subtle', size: 'small', icon: svg(ICONS.settings) }).element,
    'spacer',
    FIconButton({ label: '帮助', icon: svg(ICONS.info) }).element,
  ],
});

const popBtn = FButton({ label: '浮层说明', appearance: 'secondary' });
const popText = document.createElement('div');
popText.textContent = '浮层内容随便塞：文字、列表、按钮都行。点外面或按 Esc 只抛 dismiss。';
Object.assign(popText.style, { fontSize: 'var(--fontSizeBase200)', color: 'var(--colorNeutralForeground2)' });
const popBody = document.createElement('div');
popBody.style.display = 'flex';
popBody.style.flexDirection = 'column';
popBody.style.gap = '8px';
popBody.append(FInfoLabel({ text: 'placement = end', icon: svg(ICONS.info) }).element, popText);

const popover = FPopover({ anchor: popBtn.element, content: popBody, placement: 'end', open: true });
let popoverOpen = true;
popBtn.addEventListener('click', () => {
  popoverOpen = !popoverOpen;
  popover.update({ open: popoverOpen });
});
popover.addEventListener('dismiss', () => {
  popoverOpen = false;
  popover.update({ open: false });
});

const skeletonText = FSkeleton({ variant: 'text', lines: 3 });
skeletonText.element.style.maxWidth = '260px';
const skeletonCircle = FSkeleton({ variant: 'circle', width: 40 });
const skeletonRect = FSkeleton({ variant: 'rect', width: '100%', height: 56 });
skeletonRect.element.style.width = '180px';

const overlayCard = FCard({
  content: [
    editorToolbar.element,
    divider(),
    row(skeletonCircle.element, skeletonText.element),
    skeletonRect.element,
    row(popover.element),
  ],
});

// ---------- P2：人物 / 取色 ----------
const personaOnline = FPersona({
  name: '大肥鱼',
  secondaryText: 'owner · 正在写控件',
  presence: 'available',
});
const personaBusy = FPersona({
  name: '李雷',
  secondaryText: '协作者 · 忙',
  presence: 'busy',
  size: 'small',
});
const personaDetail = FPersona({
  name: 'XG',
  secondaryText: '离线 · 三周未登录',
});
const personaHuge = FPersona({
  name: '李四',
  primaryText: '李四',
  secondaryText: 'Visual Desktop',
  tertiaryText: 'owner · 上海',
  quaternaryText: '最后活跃 2 小时前',
  presence: 'away',
  size: 'extra-large',
});
const personaPresenceOnly = FPersona({
  name: '会议中',
  presence: 'busy',
  presenceOnly: true,
  size: 'medium',
});

const colorPicker = FColorPicker({ value: '#0f6cbd', ariaLabel: '主题色' });
const colorNote = note('主题色 #0f6cbd');
colorPicker.addEventListener('change', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail.value;
  colorPicker.update({ value });
  colorNote.textContent = `主题色 ${value}`;
});

const swatchPicker = FSwatchPicker({
  colors: ['#0f6cbd', '#107c10', '#d13438', '#f7b52c', '#5c2d91', '#00b7c3'],
  value: '#0f6cbd',
  ariaLabel: '强调色',
});
swatchPicker.addEventListener('change', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail.value;
  swatchPicker.update({ value });
  colorNote.textContent = `强调色 ${value}`;
});

const personaCard = FCard({
  content: [
    row(personaOnline.element, personaBusy.element, personaDetail.element),
    divider(),
    row(personaHuge.element, personaPresenceOnly.element),
    divider(),
    row(colorPicker.element, swatchPicker.element),
    colorNote,
    note('六档尺寸、四行文字都照官方 Persona；不给头像画名字首字。'),
  ],
});

// ---------- P2：日期 ----------
const todayStr = new Date().toISOString().slice(0, 10);

const calendarStandalone = FCalendar({ value: todayStr, ariaLabel: '日历' });
const calendarInPicker = FCalendar({ value: todayStr });
const dateNote = note(`选中 ${todayStr}`);

const datePicker = FDatePicker({
  value: todayStr,
  placeholder: '选择日期',
  content: calendarInPicker.element,
  ariaLabel: '选择日期',
});
datePicker.addEventListener('open-change', (event) => {
  const open = (event as CustomEvent<{ open: boolean }>).detail.open;
  dateNote.textContent = open ? '日历已展开' : dateNote.textContent;
});

calendarInPicker.addEventListener('select', (event) => {
  const date = (event as CustomEvent<{ date: string }>).detail.date;
  datePicker.update({ value: date });
  dateNote.textContent = `选中 ${date}`;
  datePicker.close();
});

calendarStandalone.addEventListener('select', (event) => {
  const date = (event as CustomEvent<{ date: string }>).detail.date;
  calendarStandalone.update({ value: date });
  dateNote.textContent = `日历选中 ${date}`;
});

const dateCard = FCard({
  content: [
    row(datePicker.element, calendarStandalone.element),
    dateNote,
    note('点框弹日历，选完自动收起；值还是靠外面回灌。'),
  ],
});

// ---------- P2：轮播 / 手风琴 ----------
const slide = (eyebrow: string, text: string): HTMLElement => {
  const el = document.createElement('div');
  Object.assign(el.style, {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '6px',
    height: '184px',
    padding: '24px 56px 48px',
    color: 'var(--colorNeutralForeground1)',
  });
  const small = document.createElement('span');
  small.textContent = eyebrow;
  Object.assign(small.style, {
    fontSize: 'var(--fontSizeBase200)',
    color: 'var(--colorNeutralForeground3)',
    letterSpacing: '0.04em',
  });
  const big = document.createElement('span');
  big.textContent = text;
  Object.assign(big.style, {
    fontSize: 'var(--fontSizeBase500)',
    fontWeight: '600',
  });
  el.append(small, big);
  return el;
};

const carousel = FCarousel({
  items: [
    slide('01 · 零依赖', '产物里只有自己的代码和 CSS'),
    slide('02 · 受控', '值靠 update 灌进来，交互靠事件抛出去'),
    slide('03 · 换肤', '换一份 tokens.css，TS 一行不动'),
  ],
  index: 0,
  ariaLabel: '三条纪律',
});
let carouselIndex = 0;
carousel.addEventListener('change', (event) => {
  carouselIndex = (event as CustomEvent<{ index: number }>).detail.index;
  carousel.update({ index: carouselIndex });
});

const accordionItems = [
  {
    id: 'persona',
    title: '人物卡里不存业务状态',
    expanded: true,
    content: note('名字、副标题、状态点都是灌进来的；点了只冒泡原生 click。'),
  },
  {
    id: 'calendar',
    title: '日历自己管视图月',
    expanded: false,
    content: note('翻月是纯 UI，选中的值只抛 select，不替你记。'),
  },
  {
    id: 'legacy',
    title: '旧版主题（禁用）',
    disabled: true,
    expanded: false,
    content: note('这一条点不动。'),
  },
];

const accordion = FAccordion({ ariaLabel: 'P2 说明', items: accordionItems });

accordion.addEventListener('toggle', (event) => {
  const detail = (event as CustomEvent<{ id: string; expanded: boolean; openItems: string[] }>).detail;
  accordion.update({
    items: accordionItems.map((item) => ({
      ...item,
      expanded: detail.openItems.includes(item.id),
    })),
  });
});

const mediaCard = FCard({
  content: [
    carousel.element,
    note('一次一页；上一页/下一页/圆点都只抛 change，index 回灌。'),
    divider(),
    accordion.element,
  ],
});

// ---------- 组装 ----------
// 每块用 FCard 当壳，标题走 header 槽，避免卡片套卡片。
const title = (text: string): HTMLElement => {
  const el = document.createElement('span');
  el.textContent = text;
  return el;
};

buttonCard.update({ header: title('按钮') });
fieldCard.update({ header: title('表单字段') });
formCard.update({ header: title('开关 / 选择') });
feedbackCard.update({ header: title('状态与反馈') });
listCard.update({ header: title('列表与导航') });
panelCard.update({ header: title('面板') });
tableCard.update({ header: title('数据表格') });
toolCard.update({ header: title('步进 / 搜索 / 菜单') });
pathCard.update({ header: title('路径 / 提示 / 标签') });
overlayCard.update({ header: title('工具栏 / 浮层 / 骨架') });
personaCard.update({ header: title('人物 / 取色') });
dateCard.update({ header: title('日期') });
mediaCard.update({ header: title('轮播 / 手风琴') });

gallery.replaceChildren(
  buttonCard.element,
  fieldCard.element,
  formCard.element,
  feedbackCard.element,
  listCard.element,
  panelCard.element,
  tableCard.element,
  toolCard.element,
  pathCard.element,
  overlayCard.element,
  personaCard.element,
  dateCard.element,
  mediaCard.element,
);

tableCard.element.classList.add('demo-span-2');
personaCard.element.classList.add('demo-span-3');
dateCard.element.classList.add('demo-span-3');
mediaCard.element.classList.add('demo-span-3');

for (const el of gallery.children) {
  el.classList.add('fc-elevation-2');
}
