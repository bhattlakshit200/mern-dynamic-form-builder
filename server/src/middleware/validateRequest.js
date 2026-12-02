import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body against a Zod schema and replaces req.body with parsed data.
 */
export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const fieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'body';
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return next(
      new AppError(
        result.error.issues[0]?.message || 'Invalid request payload',
        400,
        fieldErrors
      )
    );
  }

  req.body = result.data;
  return next();
};
