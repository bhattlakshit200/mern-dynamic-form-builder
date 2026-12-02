import { formService } from '../services/formService.js';

export const formController = {
  async list(_req, res) {
    const forms = await formService.listForms();
    res.json({ success: true, data: forms });
  },

  async getById(req, res) {
    const form = await formService.getFormById(req.params.id);
    res.json({ success: true, data: form });
  },

  async create(req, res) {
    const form = await formService.createForm(req.body);
    res.status(201).json({ success: true, data: form });
  },

  async update(req, res) {
    const form = await formService.updateForm(req.params.id, req.body);
    res.json({ success: true, data: form });
  },

  async remove(req, res) {
    await formService.deleteForm(req.params.id);
    res.json({
      success: true,
      message: 'Form and associated responses deleted successfully',
    });
  },
};
