import mongoose from 'mongoose';

const responseSchema = new mongoose.Schema(
  {
    formId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Form',
      required: true,
      index: true,
    },
    answers: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    minimize: false,
    versionKey: false,
  }
);

responseSchema.index({ formId: 1, submittedAt: -1 });

export const Response = mongoose.model('Response', responseSchema);
