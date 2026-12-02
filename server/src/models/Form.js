import mongoose from 'mongoose';

export const FIELD_TYPES = [
  'text',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
];

export const CHOICE_FIELD_TYPES = new Set(['dropdown', 'radio', 'checkbox']);

const fieldSchema = new mongoose.Schema(
  {
    fieldId: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: FIELD_TYPES,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    placeholder: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const formSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Form title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    shareId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fields: {
      type: [fieldSchema],
      default: [],
    },
    responseCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Form = mongoose.model('Form', formSchema);
