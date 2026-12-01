const { ZodError } = require('zod');

exports.asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return next(result.error);
  req.body = result.data;
  next();
};

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    const errors = {};
    err.issues.forEach((i) => { errors[i.path.join('.') || 'form'] ??= i.message; });
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  if (err.code === '23505') return res.status(409).json({ message: 'A record with this email already exists' });
  if (err.code === '23503') return res.status(400).json({ message: 'Referenced record does not exist' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};
