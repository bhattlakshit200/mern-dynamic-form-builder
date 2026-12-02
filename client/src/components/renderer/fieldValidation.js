const isValidIsoDate = (value) => {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
};

/**
 * Mirrors backend validation rules on the client for instant inline feedback.
 */
export const validateFormAnswers = (fields = [], answers = {}) => {
  const errors = {};

  for (const field of fields) {
    const raw = answers[field.fieldId];

    switch (field.type) {
      case 'text': {
        const text = raw === undefined || raw === null ? '' : String(raw).trim();
        if (field.required && !text) {
          errors[field.fieldId] = `${field.label} is required`;
        }
        break;
      }

      case 'number': {
        const rawStr = raw === undefined || raw === null ? '' : String(raw).trim();
        if (!rawStr) {
          if (field.required) {
            errors[field.fieldId] = `${field.label} is required`;
          }
          break;
        }
        const parsed = Number(rawStr);
        if (!Number.isFinite(parsed)) {
          errors[field.fieldId] = `${field.label} must be a valid number`;
        }
        break;
      }

      case 'dropdown':
      case 'radio': {
        const selected = raw === undefined || raw === null ? '' : String(raw).trim();
        if (!selected) {
          if (field.required) {
            errors[field.fieldId] = `Please select an option for ${field.label}`;
          }
          break;
        }
        if (!field.options?.includes(selected)) {
          errors[field.fieldId] = `Invalid option selected for ${field.label}`;
        }
        break;
      }

      case 'checkbox': {
        const list = Array.isArray(raw) ? raw : [];
        if (field.required && list.length === 0) {
          errors[field.fieldId] = `Select at least one option for ${field.label}`;
        }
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
          errors[field.fieldId] = `${field.label} must be a valid date`;
        }
        break;
      }

      default:
        break;
    }
  }

  return errors;
};
