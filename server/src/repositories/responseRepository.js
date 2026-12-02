import { Response } from '../models/Response.js';

export const responseRepository = {
  async create({ formId, answers }) {
    const created = await Response.create({
      formId,
      answers,
      submittedAt: new Date(),
    });
    return created.toObject();
  },

  async findByFormId(formId) {
    return Response.find({ formId }).sort({ submittedAt: -1 }).lean();
  },

  async countByFormId(formId) {
    return Response.countDocuments({ formId });
  },

  async deleteByFormId(formId) {
    return Response.deleteMany({ formId });
  },
};
