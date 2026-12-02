import { Router } from 'express';
import { responseController } from '../controllers/responseController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { submitResponseSchema } from '../validators/formValidator.js';

const router = Router();

router.get('/forms/:shareId', asyncHandler(responseController.getPublicForm));
router.post(
  '/forms/:shareId/responses',
  validateBody(submitResponseSchema),
  asyncHandler(responseController.submitPublicResponse)
);

export default router;
