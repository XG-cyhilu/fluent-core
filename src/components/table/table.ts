// 表格。真实 <table>，排序只抛 sort-change，排好的数据由外面喂回来。
// 故意不做：虚拟滚动、分页、多选、列宽拖拽。要用就自己叠。

export type FTableCellValue = string | number | Node | null | undefined;

export interface FTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  /** 任何合法 CSS 宽度，比如 '160px' / '20%' */
  width?: string;
  align?: 'start' | 'center' | 'end';
}

export interface FTableRow {
  id?: string;
  cells: Record<string, FTableCellValue>;
}

export interface FTableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface FTableOptions {
  columns: FTableColumn[];
  rows: FTableRow[];
  sort?: FTableSort | null;
  size?: 'small' | 'medium';
  striped?: boolean;
  ariaLabel?: string;
}

export interface FTableSortChangeDetail {
  key: string;
  direction: 'asc' | 'desc' | null;
}

export interface FTableHandle {
  element: HTMLElement;
  update(patch: Partial<FTableOptions>): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

const sortIcon = (direction: 'asc' | 'desc' | null): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  if (direction === 'asc') path.setAttribute('d', 'M6 2l4 5H2z');
  else if (direction === 'desc') path.setAttribute('d', 'M6 10l4-5H2z');
  else path.setAttribute('d', 'M6 1.5l3.5 4h-7zM6 10.5l3.5-4h-7z');
  svg.append(path);
  return svg;
};

const cellContent = (value: FTableCellValue): string | Node => {
  if (value instanceof Node) return value;
  if (value === null || value === undefined) return '';
  return String(value);
};

export function FTable(initial: FTableOptions): FTableHandle {
  const element = document.createElement('div');
  element.className = 'fc-table-wrap';

  const table = document.createElement('table');
  table.className = 'fc-table';
  table.setAttribute('role', 'table');

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const tbody = document.createElement('tbody');
  thead.append(headRow);
  table.append(thead, tbody);
  element.append(table);

  let state: FTableOptions & Required<Pick<FTableOptions, 'size' | 'striped'>> = {
    ...initial,
    size: initial.size ?? 'medium',
    striped: initial.striped ?? false,
  };

  const renderHead = () => {
    headRow.replaceChildren();
    for (const column of state.columns) {
      const th = document.createElement('th');
      th.setAttribute('scope', 'col');
      if (column.width) th.style.width = column.width;
      if (column.align) th.style.textAlign = column.align;
      if (column.sortable) {
        const active = state.sort?.key === column.key ? state.sort.direction : null;
        th.setAttribute('aria-sort', active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : 'none');

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'fc-table__sort';
        button.dataset.key = column.key;

        const label = document.createElement('span');
        label.className = 'fc-table__sort-label';
        label.textContent = column.label;

        const iconWrap = document.createElement('span');
        iconWrap.className = 'fc-table__sort-icon';
        iconWrap.dataset.active = active ? 'true' : 'false';
        iconWrap.append(sortIcon(active));

        button.append(label, iconWrap);
        button.addEventListener('click', () => {
          const current = state.sort?.key === column.key ? state.sort.direction : null;
          const next: 'asc' | 'desc' | null = current === 'asc' ? 'desc' : current === 'desc' ? null : 'asc';
          element.dispatchEvent(
            new CustomEvent<FTableSortChangeDetail>('sort-change', {
              detail: { key: column.key, direction: next },
              bubbles: true,
            }),
          );
        });
        th.append(button);
      } else {
        th.textContent = column.label;
      }
      headRow.append(th);
    }
  };

  const renderBody = () => {
    tbody.replaceChildren();
    for (const row of state.rows) {
      const tr = document.createElement('tr');
      if (row.id) tr.dataset.id = row.id;
      for (const column of state.columns) {
        const td = document.createElement('td');
        if (column.align) td.style.textAlign = column.align;
        const value = row.cells[column.key];
        const content = cellContent(value);
        if (typeof content === 'string') td.textContent = content;
        else {
          const wrap = document.createElement('span');
          wrap.className = 'fc-table__cell-node';
          wrap.append(content);
          td.append(wrap);
        }
        tr.append(td);
      }
      tbody.append(tr);
    }
  };

  const apply = (patch: Partial<FTableOptions>) => {
    const needsHead = 'columns' in patch || 'sort' in patch;
    state = { ...state, ...patch };
    table.dataset.size = state.size ?? 'medium';
    table.dataset.striped = state.striped ? 'true' : 'false';
    if (state.ariaLabel) table.setAttribute('aria-label', state.ariaLabel);
    else table.removeAttribute('aria-label');
    if (needsHead) renderHead();
    renderBody();
  };

  apply(initial);

  return {
    element,
    update: apply,
    addEventListener: (type, listener, options) => element.addEventListener(type, listener, options),
  };
}
