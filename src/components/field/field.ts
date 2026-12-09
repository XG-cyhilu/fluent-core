// 字段：label + 控件 + hint/validation。控件的值、事件一律留在控件自己身上，
// field 只做排版和状态文案，不去偷看控件内部。

export type FluentSize = 'small' | 'medium' | 'large';

export interface FFieldOptions {
  label?: string;
  /** 控件节点，直接丢进来 */
  content?: Node | null;
  hint?: string;
  required?: boolean;
  validation?: 'none' | 'error' | 'warning' | 'success';
  validationMessage?: string;
  labelFor?: string;
  size?: FluentSize;
  orientation?: 'vertical' | 'horizontal';
}

export interface FFieldHandle {
  element: HTMLElement;
  labelElement: HTMLLabelElement;
  update(patch: Partial<FFieldOptions>): void;
}

export function FField(initial: FFieldOptions = {}): FFieldHandle {
  const element = document.createElement('div');
  element.className = 'fc-field';

  const labelRow = document.createElement('div');
  labelRow.className = 'fc-field__label-row';

  const labelElement = document.createElement('label');
  labelElement.className = 'fc-label';
  const labelText = document.createElement('span');
  labelText.className = 'fc-label__text';
  const requiredEl = document.createElement('span');
  requiredEl.className = 'fc-label__required';
  labelElement.append(labelText, requiredEl);

  labelRow.append(labelElement);

  const body = document.createElement('div');
  body.className = 'fc-field__body';

  const hint = document.createElement('span');
  hint.className = 'fc-field__hint';

  const validation = document.createElement('span');
  validation.className = 'fc-field__validation';
  validation.setAttribute('role', 'alert');

  element.append(labelRow, body, hint, validation);

  let state: Required<Pick<FFieldOptions, 'validation' | 'size' | 'orientation' | 'required'>> & FFieldOptions = {
    validation: 'none',
    size: 'medium',
    orientation: 'vertical',
    required: false,
    ...initial,
  };
  let content: Node | null = null;

  const apply = (patch: Partial<FFieldOptions>) => {
    state = { ...state, ...patch };

    element.dataset.validation = state.validation;
    element.dataset.size = state.size;
    element.dataset.orientation = state.orientation;

    labelText.textContent = state.label ?? '';
    requiredEl.textContent = state.required ? '*' : '';
    labelElement.dataset.size = state.size;
    labelRow.hidden = !state.label;

    if (state.labelFor) labelElement.htmlFor = state.labelFor;
    else labelElement.removeAttribute('for');

    hint.textContent = state.hint ?? '';
    validation.textContent = state.validationMessage ?? '';

    if ('content' in patch && patch.content !== content) {
      body.replaceChildren();
      if (patch.content) body.append(patch.content);
      content = patch.content ?? null;
    }
  };

  apply(initial);

  return { element, labelElement, update: apply };
}
