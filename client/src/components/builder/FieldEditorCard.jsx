import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { FIELD_TYPE_META, isChoiceField } from '../../utils/fieldTypes.js';

export function FieldEditorCard({
  field,
  index,
  total,
  isDragging,
  isDragOver,
  onChange,
  onRemove,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) {
  const showOptions = isChoiceField(field.type);

  const handleTypeChange = (nextType) => {
    const nextIsChoice = isChoiceField(nextType);
    onChange({
      ...field,
      type: nextType,
      options: nextIsChoice
        ? field.options?.length > 0
          ? field.options
          : ['Option 1', 'Option 2']
        : [],
    });
  };

  const updateOption = (optIndex, value) => {
    const nextOptions = [...(field.options || [])];
    nextOptions[optIndex] = value;
    onChange({ ...field, options: nextOptions });
  };

  const addOption = () => {
    const nextIndex = (field.options?.length || 0) + 1;
    onChange({
      ...field,
      options: [...(field.options || []), `Option ${nextIndex}`],
    });
  };

  const removeOption = (optIndex) => {
    if ((field.options?.length || 0) <= 1) return;
    onChange({
      ...field,
      options: field.options.filter((_, idx) => idx !== optIndex),
    });
  };

  return (
    <div
      className={`field-editor-card ${isDragging ? 'dragging' : ''} ${
        isDragOver ? 'drag-over' : ''
      }`}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onDragEnd={onDragEnd}
    >
      <div className="field-editor-header">
        <div className="drag-handle" title="Drag to reorder">
          <GripVertical size={18} />
          <span className="badge badge-accent">#{index + 1}</span>
          <span className={`type-pill type-${field.type}`}>{field.type}</span>
        </div>

        <div className="field-editor-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onMove(index, index - 1)}
            disabled={index === 0}
            aria-label={`Move ${field.label || 'field'} up`}
            title="Move up"
          >
            <ArrowUp size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onMove(index, index + 1)}
            disabled={index === total - 1}
            aria-label={`Move ${field.label || 'field'} down`}
            title="Move down"
          >
            <ArrowDown size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onRemove(index)}
            aria-label={`Remove ${field.label || 'field'}`}
            title="Remove field"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="field-editor-grid">
        <div className="field-group">
          <label className="field-label" htmlFor={`lbl_${field.fieldId}`}>
            Field Label <span className="required-star">*</span>
          </label>
          <input
            id={`lbl_${field.fieldId}`}
            type="text"
            className="input"
            value={field.label}
            onChange={(e) => onChange({ ...field, label: e.target.value })}
            placeholder="e.g. Full Name"
            maxLength={120}
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor={`type_${field.fieldId}`}>
            Field Type
          </label>
          <select
            id={`type_${field.fieldId}`}
            className="select"
            value={field.type}
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            {FIELD_TYPE_META.map((meta) => (
              <option key={meta.type} value={meta.type}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(field.type === 'text' || field.type === 'number' || field.type === 'dropdown') && (
        <div className="field-group">
          <label className="field-label" htmlFor={`ph_${field.fieldId}`}>
            Placeholder Text
          </label>
          <input
            id={`ph_${field.fieldId}`}
            type="text"
            className="input"
            value={field.placeholder || ''}
            onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
            placeholder="Optional helper placeholder"
            maxLength={160}
          />
        </div>
      )}

      {showOptions && (
        <div className="options-editor">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="field-label">Options</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addOption}
            >
              <Plus size={14} />
              Add Option
            </button>
          </div>

          {(field.options || []).map((opt, optIdx) => (
            <div key={`${field.fieldId}_opt_${optIdx}`} className="option-row">
              <input
                type="text"
                className="input"
                value={opt}
                onChange={(e) => updateOption(optIdx, e.target.value)}
                placeholder={`Option ${optIdx + 1}`}
                aria-label={`Option ${optIdx + 1}`}
              />
              <button
                type="button"
                className="icon-btn icon-btn-danger"
                onClick={() => removeOption(optIdx)}
                disabled={(field.options?.length || 0) <= 1}
                aria-label={`Delete option ${optIdx + 1}`}
                title="Remove option"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={Boolean(field.required)}
            onChange={(e) => onChange({ ...field, required: e.target.checked })}
          />
          <span>Required field</span>
        </label>
        <span
          style={{
            fontSize: '0.74rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--muted-foreground)',
          }}
        >
          {field.fieldId}
        </span>
      </div>
    </div>
  );
}
