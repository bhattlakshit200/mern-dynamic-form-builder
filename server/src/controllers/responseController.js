import { formService } from '../services/formService.js';
import { responseService } from '../services/responseService.js';

export const responseController = {
  async getPublicForm(req, res) {
    const form = await formService.getPublicFormByShareId(req.params.shareId);
    res.json({ success: true, data: form });
  },

  async submitPublicResponse(req, res) {
    const saved = await responseService.submitPublicResponse(
      req.params.shareId,
      req.body.answers
    );
    res.status(201).json({
      success: true,
      message: 'Response submitted successfully',
      data: saved,
    });
  },

  async listByForm(req, res) {
    const payload = await responseService.getFormResponsesWithAnalytics(
      req.params.id
    );
    res.json({ success: true, data: payload });
  },

  async exportCsv(req, res) {
    const { filename, csv } = await responseService.exportFormResponsesCsv(
      req.params.id
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );
    res.status(200).send(csv);
  },
};
