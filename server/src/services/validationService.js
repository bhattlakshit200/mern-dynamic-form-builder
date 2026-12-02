const isValidIsoDate = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

/**
 * Validates and sanitizes dynamic public form submissions against a Form's field schema.
 */
export const validateSubmissionAnswers = (form, rawAnswers = {}) => {
  const errors = {};
  const sanitizedAnswers = {};
  const source =
    rawAnswers && typeof rawAnswers === 'object' && !Array.isArray(rawAnswers)
      ? rawAnswers
      : {};

  for (const field of form.fields || []) {
    const raw = source[field.fieldId];

    switch (field.type) {
      case 'text': {
        const text = raw === undefined || raw === null ? '' : String(raw).trim();
        if (!text) {
          if (field.required) {
            errors[field.fieldId] = `${field.label} is required`;
          }
          break;
        }
        if (typeof raw !== 'string') {
          errors[field.fieldId] = `${field.label} must be text`;
          break;
        }
        sanitizedAnswers[field.fieldId] = text;
        break;
      }

      case 'number': {
        if (raw === undefined || raw === null || raw === '') {
          if (field.required) {
            errors[field.fieldId] = `${field.label} is required`;
          }
          break;
        }
        if (typeof raw === 'boolean' || Array.isArray(raw)) {
          errors[field.fieldId] = `${field.label} must be a valid number`;
          break;
        }
        const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim());
        if (!Number.isFinite(parsed)) {
          errors[field.fieldId] = `${field.label} must be a valid number`;
          break;
        }
        sanitizedAnswers[field.fieldId] = parsed;
        break;
      }

      case 'dropdown':
      case 'radio': {
        const selected =
          raw === undefined || raw === null ? '' : String(raw).trim();
        if (!selected) {
          if (field.required) {
            errors[field.fieldId] = `Please select an option for ${field.label}`;
          }
          break;
        }
        if (typeof raw !== 'string' || !field.options.includes(selected)) {
          errors[field.fieldId] = `Invalid option selected for ${field.label}`;
          break;
        }
        sanitizedAnswers[field.fieldId] = selected;
        break;
      }

      case 'checkbox': {
        if (raw === undefined || raw === null) {
          if (field.required) {
            errors[field.fieldId] = `Select at least one option for ${field.label}`;
          }
          break;
        }
        if (!Array.isArray(raw)) {
          errors[field.fieldId] = `${field.label} must be a list of selected options`;
          break;
        }
        const uniqueSelected = [...new Set(raw.map((item) => String(item).trim()))].filter(
          Boolean
        );
        if (uniqueSelected.length === 0) {
          if (field.required) {
            errors[field.fieldId] = `Select at least one option for ${field.label}`;
          }
          break;
        }
        const invalidOption = uniqueSelected.find(
          (opt) => !field.options.includes(opt)
        );
        if (invalidOption) {
          errors[field.fieldId] = `Invalid option "${invalidOption}" for ${field.label}`;
          break;
        }
        sanitizedAnswers[field.fieldId] = uniqueSelected;
        break;
      }

      case 'date': {
        const dateStr = raw === undefined || raw === null ? '' : String(raw).trim();
        if (!dateStr) {
          if (field.required) {
            errors[field.fieldId] = `${field.label} is required`;
          }
          break;
        }
        if (!isValidIsoDate(dateStr)) {
          errors[field.fieldId] = `${field.label} must be a valid date (YYYY-MM-DD)`;
          break;
        }
        sanitizedAnswers[field.fieldId] = dateStr;
        break;
      }

      default:
        break;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitizedAnswers,
  };
};
