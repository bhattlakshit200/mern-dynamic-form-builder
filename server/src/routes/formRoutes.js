import { Router } from 'express';
import { formController } from '../controllers/formController.js';
import { responseController } from '../controllers/responseController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createFormSchema, updateFormSchema } from '../validators/formValidator.js';

const router = Router();

router.get('/', asyncHandler(formController.list));
router.post('/', validateBody(createFormSchema), asyncHandler(formController.create));
router.get('/:id', asyncHandler(formController.getById));
router.put('/:id', validateBody(updateFormSchema), asyncHandler(formController.update));
router.delete('/:id', asyncHandler(formController.remove));

router.get('/:id/responses', asyncHandler(responseController.listByForm));
router.get('/:id/responses/export', asyncHandler(responseController.exportCsv));

export default router;
