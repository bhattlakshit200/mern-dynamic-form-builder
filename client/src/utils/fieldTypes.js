export const FIELD_TYPE_META = [
  { type: 'text', label: 'Text', defaultLabel: 'Short Answer', hasOptions: false },
  { type: 'number', label: 'Number', defaultLabel: 'Numeric Value', hasOptions: false },
  {
    type: 'dropdown',
    label: 'Dropdown',
    defaultLabel: 'Select Option',
    hasOptions: true,
    defaultOptions: ['Option 1', 'Option 2'],
  },
  {
    type: 'radio',
    label: 'Radio Buttons',
    defaultLabel: 'Single Choice',
    hasOptions: true,
    defaultOptions: ['Choice A', 'Choice B'],
  },
  {
    type: 'checkbox',
    label: 'Checkboxes',
    defaultLabel: 'Multiple Choice',
    hasOptions: true,
    defaultOptions: ['Item 1', 'Item 2'],
  },
  { type: 'date', label: 'Date', defaultLabel: 'Select Date', hasOptions: false },
];

export const isChoiceField = (type) =>
  type === 'dropdown' || type === 'radio' || type === 'checkbox';

export const createDraftField = (type) => {
  const meta = FIELD_TYPE_META.find((m) => m.type === type) || FIELD_TYPE_META[0];
  const uid =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  return {
    fieldId: `fld_${uid}`,
    type: meta.type,
    label: meta.defaultLabel,
    placeholder: meta.type === 'text' || meta.type === 'number' ? 'Enter your answer' : '',
    required: false,
    options: meta.hasOptions ? [...meta.defaultOptions] : [],
  };
};
