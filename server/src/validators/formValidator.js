import { z } from 'zod';
import { CHOICE_FIELD_TYPES, FIELD_TYPES } from '../models/Form.js';

const fieldInputSchema = z
  .object({
    fieldId: z.string().trim().min(1).max(64).optional(),
    type: z.enum(FIELD_TYPES),
    label: z
      .string()
      .trim()
      .min(1, 'Field label is required')
      .max(120, 'Field label must be at most 120 characters'),
    placeholder: z.string().trim().max(160).optional().default(''),
    required: z.boolean().optional().default(false),
    options: z.array(z.string().trim().min(1, 'Option cannot be empty')).optional().default([]),
  })
  .superRefine((field, ctx) => {
    if (CHOICE_FIELD_TYPES.has(field.type)) {
      if (!field.options || field.options.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: `${field.type} fields require at least one option`,
        });
      }
      const normalized = field.options.map((opt) => opt.toLowerCase());
      if (new Set(normalized).size !== normalized.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'Options within the same field must be unique',
        });
      }
    }
  });

export const createFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Form title is required')
    .max(140, 'Form title must be at most 140 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .default(''),
  fields: z.array(fieldInputSchema).optional().default([]),
});

export const updateFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Form title is required')
    .max(140, 'Form title must be at most 140 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .default(''),
  fields: z.array(fieldInputSchema).default([]),
});

export const submitResponseSchema = z.object({
  answers: z
    .record(z.unknown())
    .refine((val) => val !== null && !Array.isArray(val), {
      message: 'Answers payload must be a key-value object',
    }),
});
