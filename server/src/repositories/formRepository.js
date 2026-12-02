import { Form } from '../models/Form.js';

export const formRepository = {
  async findAll() {
    return Form.find().sort({ updatedAt: -1 }).lean();
  },

  async findById(id) {
    return Form.findById(id).lean();
  },

  async findByShareId(shareId) {
    return Form.findOne({ shareId }).lean();
  },

  async existsByShareId(shareId) {
    const doc = await Form.exists({ shareId });
    return Boolean(doc);
  },

  async create(data) {
    const created = await Form.create(data);
    return created.toObject();
  },

  async updateById(id, data) {
    return Form.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
  },

  async deleteById(id) {
    return Form.findByIdAndDelete(id).lean();
  },

  async incrementResponseCount(id, delta = 1) {
    return Form.findByIdAndUpdate(
      id,
      { $inc: { responseCount: delta } },
      { new: true }
    ).lean();
  },
};
