/**
 * 404 Not Found middleware.
 * Returns a 404 response for any route that doesn't match.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

module.exports = notFound;
