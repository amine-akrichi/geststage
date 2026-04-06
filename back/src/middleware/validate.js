const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (!error) {
    return next();
  }

  console.error('Validation error on request body:', error.details.map(d => d.message));

  return res.status(400).json({
    message: 'Validation error',
    details: error.details.map((detail) => detail.message)
  });
};

module.exports = { validate };
