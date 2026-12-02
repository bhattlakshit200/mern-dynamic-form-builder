import {
  Calendar,
  CheckSquare,
  ChevronDownSquare,
  CircleDot,
  GripVertical,
  Hash,
  Type,
} from 'lucide-react';
import { FIELD_TYPE_META } from '../../utils/fieldTypes.js';

const ICONS = {
  text: Type,
  number: Hash,
  dropdown: ChevronDownSquare,
  radio: CircleDot,
  checkbox: CheckSquare,
  date: Calendar,
};

export function FieldPalette({
  onAddField,
  onDragTypeStart,
  onDragTypeEnd,
  variant = 'inline',
}) {
  const handleDragStart = (e, type) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/x-formcraft-new-field', type);
    e.dataTransfer.setData('text/plain', `new:${type}`);
    onDragTypeStart?.(type);
  };

  if (variant === 'sidebar') {
    return (
      <div className="sidebar-palette">
        <span className="sidebar-section-label" style={{ paddingLeft: 4 }}>
          Add Fields (Drag or Click)
        </span>
        <div className="sidebar-palette-list">
          {FIELD_TYPE_META.map((item) => {
            const Icon = ICONS[item.type] || Type;
            return (
              <button
                key={item.type}
                type="button"
                className="sidebar-palette-btn"
                draggable
                onDragStart={(e) => handleDragStart(e, item.type)}
                onDragEnd={() => onDragTypeEnd?.()}
                onClick={() => onAddField?.(item.type)}
                title={`Drag into form or click to add ${item.label}`}
              >
                <span className={`sidebar-palette-icon type-${item.type}`}>
                  <Icon size={14} />
                </span>
                <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
                <GripVertical size={14} style={{ opacity: 0.45 }} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: 'var(--muted-foreground)',
          marginBottom: 8,
        }}
      >
        Add Field — Tap or Drag into Form
      </div>
      <div className="palette-bar">
        {FIELD_TYPE_META.map((item) => {
          const Icon = ICONS[item.type] || Type;
          return (
            <button
              key={item.type}
              type="button"
              className="palette-btn"
              draggable
              onDragStart={(e) => handleDragStart(e, item.type)}
              onDragEnd={() => onDragTypeEnd?.()}
              onClick={() => onAddField?.(item.type)}
              title={`Click or drag to add a ${item.label} field`}
            >
              <GripVertical size={13} style={{ opacity: 0.45, marginRight: -2 }} />
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
