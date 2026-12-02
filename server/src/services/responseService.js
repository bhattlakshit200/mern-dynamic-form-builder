import { formRepository } from '../repositories/formRepository.js';
import { responseRepository } from '../repositories/responseRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildCsv } from '../utils/csv.js';
import { formService } from './formService.js';
import { validateSubmissionAnswers } from './validationService.js';

const computeFieldAnalytics = (form, responses) => {
  const total = responses.length;

  return (form.fields || []).map((field) => {
    const values = responses
      .map((r) => r.answers?.[field.fieldId])
      .filter((v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0));

    const base = {
      fieldId: field.fieldId,
      label: field.label,
      type: field.type,
      answeredCount: values.length,
      completionRate: total > 0 ? Math.round((values.length / total) * 100) : 0,
    };

    if (field.type === 'dropdown' || field.type === 'radio' || field.type === 'checkbox') {
      const counts = Object.fromEntries(field.options.map((opt) => [opt, 0]));
      for (const val of values) {
        const list = Array.isArray(val) ? val : [val];
        for (const item of list) {
          counts[item] = (counts[item] || 0) + 1;
        }
      }

      return {
        ...base,
        optionBreakdown: Object.entries(counts).map(([option, count]) => ({
          option,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
        })),
      };
    }

    if (field.type === 'number') {
      const nums = values.map(Number).filter(Number.isFinite);
      if (nums.length === 0) {
        return { ...base, numericSummary: null };
      }
      const sum = nums.reduce((acc, n) => acc + n, 0);
      return {
        ...base,
        numericSummary: {
          min: Math.min(...nums),
          max: Math.max(...nums),
          avg: Number((sum / nums.length).toFixed(2)),
        },
      };
    }

    return base;
  });
};

const toSafeFilename = (title) => {
  const slug = String(title || 'form')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'form'}-responses.csv`;
};

export const responseService = {
  async submitPublicResponse(shareId, rawAnswers) {
    const form = await formService.getPublicFormByShareId(shareId);

    const { valid, errors, sanitizedAnswers } = validateSubmissionAnswers(
      form,
      rawAnswers
    );

    if (!valid) {
      throw new AppError('Please fix the highlighted validation errors', 400, errors);
    }

    const saved = await responseRepository.create({
      formId: form._id,
      answers: sanitizedAnswers,
    });

    await formRepository.incrementResponseCount(form._id, 1);

    return saved;
  },

  async getFormResponsesWithAnalytics(formId) {
    const form = await formService.getFormById(formId);
    const responses = await responseRepository.findByFormId(form._id);

    const analytics = {
      totalResponses: responses.length,
      lastSubmittedAt: responses[0]?.submittedAt || null,
      fields: computeFieldAnalytics(form, responses),
    };

    return { form, responses, analytics };
  },

  async exportFormResponsesCsv(formId) {
    const form = await formService.getFormById(formId);
    const responses = await responseRepository.findByFormId(form._id);

    const fields = form.fields || [];
    const headers = ['Response ID', 'Submitted At', ...fields.map((f) => f.label)];

    const rows = responses.map((response) => [
      String(response._id),
      response.submittedAt ? new Date(response.submittedAt).toISOString() : '',
      ...fields.map((field) => response.answers?.[field.fieldId] ?? ''),
    ]);

    return {
      filename: toSafeFilename(form.title),
      csv: buildCsv(headers, rows),
    };
  },
};
