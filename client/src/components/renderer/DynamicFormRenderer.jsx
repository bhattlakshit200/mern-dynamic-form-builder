import { useState } from 'react';
import { validateFormAnswers } from './fieldValidation.js';

export function DynamicFormRenderer({
  title,
  description,
  fields = [],
  onSubmit,
  submitting = false,
  submitLabel = 'Submit Response',
  previewMode = false,
  externalErrors = {},
}) {
  const [answers, setAnswers] = useState({});
  const [clientErrors, setClientErrors] = useState({});
  const [previewSuccess, setPreviewSuccess] = useState(false);

  const mergedErrors = { ...clientErrors, ...externalErrors };

  const setFieldValue = (fieldId, value) => {
    setPreviewSuccess(false);
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    if (clientErrors[fieldId]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const toggleCheckboxOption = (fieldId, option) => {
    const current = Array.isArray(answers[fieldId]) ? answers[fieldId] : [];
    const exists = current.includes(option);
    const updated = exists
      ? current.filter((item) => item !== option)
      : [...current, option];
    setFieldValue(fieldId, updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateFormAnswers(fields, answers);
    if (Object.keys(validationErrors).length > 0) {
      setClientErrors(validationErrors);
      return;
    }
    setClientErrors({});

    if (previewMode) {
      setPreviewSuccess(true);
      return;
    }

    if (onSubmit) {
      await onSubmit(answers);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{
            margin: 0,
            fontSize: previewMode ? '1.35rem' : '1.65rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            wordBreak: 'break-word',
          }}
        >
          {title?.trim() || 'Untitled Form'}
        </h2>
        {description?.trim() && (
          <p
            style={{
              margin: '8px 0 0',
              color: 'var(--muted-foreground)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {description}
          </p>
        )}
      </div>

      {fields.length === 0 ? (
        <div
          style={{
            padding: '28px 16px',
            textAlign: 'center',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--muted)',
            color: 'var(--muted-foreground)',
            fontSize: '0.9rem',
          }}
        >
          No fields added yet. Add fields from the builder to see them here.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {fields.map((field) => {
            const value = answers[field.fieldId];
            const error = mergedErrors[field.fieldId];
            const inputId = `field_${field.fieldId}`;

            return (
              <div key={field.fieldId} className="field-group">
                {field.type !== 'radio' && field.type !== 'checkbox' ? (
                  <label htmlFor={inputId} className="field-label">
                    <span>{field.label || 'Untitled Field'}</span>
                    {field.required && (
                      <span className="required-star" aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>
                ) : (
                  <span className="field-label" id={`${inputId}_label`}>
                    <span>{field.label || 'Untitled Field'}</span>
                    {field.required && (
                      <span className="required-star" aria-hidden="true">
                        *
                      </span>
                    )}
                  </span>
                )}

                {field.type === 'text' && (
                  <input
                    id={inputId}
                    type="text"
                    className={`input ${error ? 'input-error' : ''}`}
                    placeholder={field.placeholder || 'Your answer'}
                    value={value ?? ''}
                    onChange={(e) => setFieldValue(field.fieldId, e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}_err` : undefined}
                  />
                )}

                {field.type === 'number' && (
                  <input
                    id={inputId}
                    type="number"
                    step="any"
                    className={`input ${error ? 'input-error' : ''}`}
                    placeholder={field.placeholder || '0'}
                    value={value ?? ''}
                    onChange={(e) => setFieldValue(field.fieldId, e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}_err` : undefined}
                  />
                )}

                {field.type === 'date' && (
                  <input
                    id={inputId}
                    type="date"
                    className={`input ${error ? 'input-error' : ''}`}
                    value={value ?? ''}
                    onChange={(e) => setFieldValue(field.fieldId, e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}_err` : undefined}
                  />
                )}

                {field.type === 'dropdown' && (
                  <select
                    id={inputId}
                    className={`select ${error ? 'input-error' : ''}`}
                    value={value ?? ''}
                    onChange={(e) => setFieldValue(field.fieldId, e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}_err` : undefined}
                  >
                    <option value="">
                      {field.placeholder || 'Select an option...'}
                    </option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}

                {field.type === 'radio' && (
                  <div
                    className="choice-list"
                    role="radiogroup"
                    aria-labelledby={`${inputId}_label`}
                  >
                    {(field.options || []).map((opt) => (
                      <label key={opt} className="choice-item">
                        <input
                          type="radio"
                          name={inputId}
                          value={opt}
                          checked={value === opt}
                          onChange={() => setFieldValue(field.fieldId, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {field.type === 'checkbox' && (
                  <div
                    className="choice-list"
                    role="group"
                    aria-labelledby={`${inputId}_label`}
                  >
                    {(field.options || []).map((opt) => {
                      const checked = Array.isArray(value) && value.includes(opt);
                      return (
                        <label key={opt} className="choice-item">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCheckboxOption(field.fieldId, opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {error && (
                  <span id={`${inputId}_err`} className="error-text" role="alert">
                    {error}
                  </span>
                )}
              </div>
            );
          })}

          {previewSuccess && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--success-soft)',
                color: 'var(--success)',
                fontSize: '0.86rem',
                fontWeight: 600,
              }}
            >
              Preview validation passed! Responses are saved when submitted via the public URL.
            </div>
          )}

          <div style={{ paddingTop: 6, display: 'flex', gap: 10 }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : submitLabel}
            </button>
            {previewMode && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setAnswers({});
                  setClientErrors({});
                  setPreviewSuccess(false);
                }}
              >
                Reset Preview
              </button>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
