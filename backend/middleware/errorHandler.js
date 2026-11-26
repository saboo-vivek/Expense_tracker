/**
 * Centralized Global Error Handling Middleware
 */

const errorHandler = (err, req, res, next) => {
   const statusCode = err.statusCode || (err.status ? err.status : 500);
   const message = err.message || "Internal server error";

   // Log non-4xx errors in development / test logs
   if (statusCode >= 500) {
      console.error(`[ServerError] ${req.method} ${req.originalUrl}:`, err);
   }

   res.status(statusCode).json({
      success: false,
      error: message,
      ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
   });
};

const notFound = (req, res, next) => {
   res.status(404).json({
      success: false,
      error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
   });
};

module.exports = {
   errorHandler,
   notFound,
};
