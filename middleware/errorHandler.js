const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = { ...err };
  error.message = err.message;

  // SQLite constraint error
  if (err.code === 'SQLITE_CONSTRAINT') {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // SQLite error
  if (err.code && err.code.startsWith('SQLITE_')) {
    const message = 'Database error occurred';
    error = { message, statusCode: 500 };
  }

  // Validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;