import mongoose from 'mongoose';
import { CHOICE_FIELD_TYPES } from '../models/Form.js';
import { formRepository } from '../repositories/formRepository.js';
import { responseRepository } from '../repositories/responseRepository.js';
import { AppError } from '../utils/AppError.js';
import { generateFieldId, generateShareId } from '../utils/idGenerator.js';

const normalizeFields = (fields = []) => {
  const seenIds = new Set();

  return fields.map((field) => {
    let fieldId = field.fieldId?.trim() || generateFieldId();
    while (seenIds.has(fieldId)) {
      fieldId = generateFieldId();
    }
    seenIds.add(fieldId);

    const options = CHOICE_FIELD_TYPES.has(field.type)
      ? field.options.map((opt) => opt.trim()).filter(Boolean)
      : [];

    return {
      fieldId,
      type: field.type,
      label: field.label.trim(),
      placeholder: (field.placeholder || '').trim(),
      required: Boolean(field.required),
      options,
    };
  });
};

const createUniqueShareId = async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateShareId();
    const exists = await formRepository.existsByShareId(candidate);
    if (!exists) return candidate;
  }
  return generateShareId(10);
};

const assertValidObjectId = (id, label = 'form ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

export const formService = {
  async listForms() {
    return formRepository.findAll();
  },

  async getFormById(id) {
    assertValidObjectId(id);
    const form = await formRepository.findById(id);
    if (!form) {
      throw new AppError('Form not found', 404);
    }
    return form;
  },

  async getPublicFormByShareId(shareId) {
    const form = await formRepository.findByShareId(shareId);
    if (!form) {
      throw new AppError('Form not found or no longer available', 404);
    }
    return form;
  },

  async createForm(payload) {
    const shareId = await createUniqueShareId();
    return formRepository.create({
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      shareId,
      fields: normalizeFields(payload.fields),
    });
  },

  async updateForm(id, payload) {
    assertValidObjectId(id);
    const updated = await formRepository.updateById(id, {
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      fields: normalizeFields(payload.fields),
    });

    if (!updated) {
      throw new AppError('Form not found', 404);
    }
    return updated;
  },

  async deleteForm(id) {
    assertValidObjectId(id);
    const deleted = await formRepository.deleteById(id);
    if (!deleted) {
      throw new AppError('Form not found', 404);
    }
    await responseRepository.deleteByFormId(id);
    return deleted;
  },
};
