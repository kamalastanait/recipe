const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Not Found: ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  if (err && err.code === 11000) {
    return res.status(400).json({
      error: "Duplicate field value",
      details: err.keyValue
    });
  }

  if (err && err.name === "CastError") {
    return res.status(400).json({ error: "Invalid ID format" });
  }

  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || "Server error" });
};

module.exports = { notFound, errorHandler };
