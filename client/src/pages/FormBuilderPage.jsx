import { ArrowLeft, Copy, ExternalLink, PlusCircle, Save } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formsApi } from '../api/formsApi.js';
import { FieldEditorCard } from '../components/builder/FieldEditorCard.jsx';
import { FieldPalette } from '../components/builder/FieldPalette.jsx';
import { LivePreviewPanel } from '../components/builder/LivePreviewPanel.jsx';
import { useToast } from '../components/layout/ToastProvider.jsx';
import { useBuilderContext } from '../context/BuilderContext.jsx';
import { createDraftField, isChoiceField } from '../utils/fieldTypes.js';
import { buildPublicShareUrl } from '../utils/formatters.js';

export function FormBuilderPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { registerBuilder, unregisterBuilder } = useBuilderContext() || {};

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState(() => [createDraftField('text')]);
  const [shareId, setShareId] = useState('');

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [draggingNewType, setDraggingNewType] = useState(null);
  const [dropZoneActive, setDropZoneActive] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;

    const fetchForm = async () => {
      setLoading(true);
      setError('');
      try {
        const form = await formsApi.getById(id);
        if (!active) return;
        setTitle(form.title || '');
        setDescription(form.description || '');
        setFields(form.fields || []);
        setShareId(form.shareId || '');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load form');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchForm();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  const addField = useCallback((type, insertAtIndex = null) => {
    const newField = createDraftField(type);
    setFields((prev) => {
      if (insertAtIndex === null || insertAtIndex < 0 || insertAtIndex > prev.length) {
        return [...prev, newField];
      }
      const next = [...prev];
      next.splice(insertAtIndex, 0, newField);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!registerBuilder || !unregisterBuilder) return undefined;
    registerBuilder({
      onAddField: (type) => addField(type),
      onDragTypeStart: (type) => setDraggingNewType(type),
      onDragTypeEnd: () => {
        setDraggingNewType(null);
        setDropZoneActive(false);
        setDragOverIndex(null);
      },
    });
    return () => {
      unregisterBuilder();
    };
  }, [registerBuilder, unregisterBuilder, addField]);

  const getDraggedNewFieldType = (e) => {
    const custom = e.dataTransfer?.getData('application/x-formcraft-new-field');
    if (custom) return custom;
    const plain = e.dataTransfer?.getData('text/plain') || '';
    if (plain.startsWith('new:')) return plain.slice(4);
    return draggingNewType;
  };

  const updateField = (index, updatedField) => {
    setFields((prev) => prev.map((f, i) => (i === index ? updatedField : f)));
  };

  const removeField = (index) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const moveField = (fromIndex, toIndex) => {
    if (
      toIndex < 0 ||
      toIndex >= fields.length ||
      fromIndex === toIndex ||
      fromIndex === null
    ) {
      return;
    }
    setFields((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleDragStart = (e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    const newType = getDraggedNewFieldType(e);
    if (newType && e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    e.stopPropagation();
    const newType = getDraggedNewFieldType(e);
    if (newType) {
      addField(newType, targetIndex);
    } else {
      moveField(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
    setDraggingNewType(null);
    setDropZoneActive(false);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
    setDraggingNewType(null);
    setDropZoneActive(false);
  };

  const handleDropZoneDragOver = (e) => {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = getDraggedNewFieldType(e) ? 'copy' : 'move';
    }
    if (!dropZoneActive) {
      setDropZoneActive(true);
    }
  };

  const handleDropZoneDrop = (e) => {
    e.preventDefault();
    const newType = getDraggedNewFieldType(e);
    if (newType) {
      addField(newType);
    } else if (dragIndex !== null) {
      moveField(dragIndex, fields.length - 1);
    }
    setDragIndex(null);
    setDragOverIndex(null);
    setDraggingNewType(null);
    setDropZoneActive(false);
  };

  const validateBuilder = () => {
    if (!title.trim()) {
      return 'Form title is required';
    }
    for (let i = 0; i < fields.length; i += 1) {
      const f = fields[i];
      if (!f.label?.trim()) {
        return `Field #${i + 1} must have a label`;
      }
      if (isChoiceField(f.type)) {
        const cleaned = (f.options || []).map((o) => o.trim()).filter(Boolean);
        if (cleaned.length === 0) {
          return `Field "${f.label}" requires at least one non-empty option`;
        }
        const unique = new Set(cleaned.map((o) => o.toLowerCase()));
        if (unique.size !== cleaned.length) {
          return `Field "${f.label}" has duplicate options`;
        }
      }
    }
    return null;
  };

  const handleSave = async () => {
    const validationError = validateBuilder();
    if (validationError) {
      setError(validationError);
      showToast(validationError, 'error');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        fields: fields.map((f) => ({
          fieldId: f.fieldId,
          type: f.type,
          label: f.label.trim(),
          placeholder: (f.placeholder || '').trim(),
          required: Boolean(f.required),
          options: isChoiceField(f.type)
            ? (f.options || []).map((o) => o.trim()).filter(Boolean)
            : [],
        })),
      };

      if (isEditMode) {
        const updated = await formsApi.update(id, payload);
        setFields(updated.fields || []);
        setShareId(updated.shareId || '');
        showToast('Form saved successfully', 'success');
      } else {
        const created = await formsApi.create(payload);
        showToast('Form created! Ready to share.', 'success');
        navigate(`/forms/${created._id}/edit`, { replace: true });
      }
    } catch (err) {
      const msg = err.message || 'Failed to save form';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const copyShareUrl = async () => {
    if (!shareId) return;
    try {
      await navigator.clipboard.writeText(buildPublicShareUrl(shareId));
      showToast('Public form URL copied', 'success');
    } catch {
      showToast('Unable to copy link', 'error');
    }
  };

  if (loading) {
    return (
      <div className="card empty-state">
        <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>Loading form studio...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="builder-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} />
            Back
          </Link>
          <div>
            <h1 className="page-title" style={{ fontSize: '1.4rem' }}>
              {isEditMode ? 'Edit Form' : 'Create New Form'}
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {shareId && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={copyShareUrl}
              >
                <Copy size={14} />
                Copy Public Link
              </button>
              <Link
                to={`/f/${shareId}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={14} />
                Open Public Form
              </Link>
            </>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Form'}
          </button>
        </div>
      </div>

      {error && (
        <div className="banner-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="builder-grid">
        <div className="card builder-panel">
          <div className="field-group">
            <label className="field-label" htmlFor="form_title">
              Form Title <span className="required-star">*</span>
            </label>
            <input
              id="form_title"
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Customer Onboarding Survey"
              maxLength={140}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="form_description">
              Description
            </label>
            <textarea
              id="form_description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context or instructions for respondents..."
              maxLength={1000}
            />
          </div>

          <div className="mobile-only-palette">
            <FieldPalette
              onAddField={(type) => addField(type)}
              onDragTypeStart={(type) => setDraggingNewType(type)}
              onDragTypeEnd={() => {
                setDraggingNewType(null);
                setDropZoneActive(false);
                setDragOverIndex(null);
              }}
            />
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--muted-foreground)',
                }}
              >
                Fields ({fields.length}) — Drag from above to add, or drag cards to reorder
              </span>
            </div>

            {fields.length === 0 ? (
              <div
                className={`drop-zone ${draggingNewType ? 'ready' : ''} ${
                  dropZoneActive ? 'active' : ''
                }`}
                style={{ padding: '36px 20px', marginTop: 0 }}
                onDragOver={handleDropZoneDragOver}
                onDragLeave={() => setDropZoneActive(false)}
                onDrop={handleDropZoneDrop}
              >
                <PlusCircle size={18} />
                <span>
                  Drop a field here or click a field type above to start building
                </span>
              </div>
            ) : (
              <>
                <div className="fields-stack">
                  {fields.map((field, index) => (
                    <FieldEditorCard
                      key={field.fieldId}
                      field={field}
                      index={index}
                      total={fields.length}
                      isDragging={dragIndex === index}
                      isDragOver={dragOverIndex === index && dragIndex !== index}
                      onChange={(updated) => updateField(index, updated)}
                      onRemove={removeField}
                      onMove={moveField}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                </div>

                <div
                  className={`drop-zone ${draggingNewType ? 'ready' : ''} ${
                    dropZoneActive ? 'active' : ''
                  }`}
                  onDragOver={handleDropZoneDragOver}
                  onDragLeave={() => setDropZoneActive(false)}
                  onDrop={handleDropZoneDrop}
                >
                  <PlusCircle size={16} />
                  <span>
                    {draggingNewType
                      ? `Drop to append "${draggingNewType}" field here`
                      : 'Drag a field type here to append (or drop onto a card to insert above)'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        <LivePreviewPanel title={title} description={description} fields={fields} />
      </div>
    </div>
  );
}
