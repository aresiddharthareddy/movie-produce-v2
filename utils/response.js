const response = {
  success: (res, data, message = 'Success', statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  },

  error: (res, message = 'Server error', statusCode = 500, error = null) => {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(error && { error: error.message })
    });
  },

  notFound: (res, message = 'Resource not found') => {
    return response.error(res, message, 404);
  },

  badRequest: (res, message = 'Bad request') => {
    return response.error(res, message, 400);
  },

  unauthorized: (res, message = 'Unauthorized') => {
    return response.error(res, message, 401);
  }
};

module.exports = response;