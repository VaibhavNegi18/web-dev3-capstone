exports.notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Server error';
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID format'; }
  if (err.code === 11000) { status = 400; message = 'Duplicate value, record already exists'; }
  if (err.name === 'ValidationError') { status = 400; }
  res.status(status).json({ success: false, message });
};
