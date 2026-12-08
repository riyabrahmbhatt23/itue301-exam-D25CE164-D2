module.exports = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false, message: 'Validation failed.',
      errors: Object.values(err.errors).map(error => error.message),
    });
  }
  if (err.code === 11000) {
    const message = err.keyPattern?.email ? 'Email is already registered.' : 'A unique value is already in use.';
    return res.status(409).json({ success: false, message });
  }
  if (err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or JSON body.' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
};
