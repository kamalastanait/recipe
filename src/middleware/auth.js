const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith("Bearer ")) {
    throw new ApiError(401, "Unauthorized: Missing Bearer token");
  }

  const token = auth.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-passwordHash");

    if (!user) throw new ApiError(401, "Unauthorized: User not found");

    req.user = user;
    next();
  } catch {
    throw new ApiError(401, "Unauthorized: Invalid or expired token");
  }
});

module.exports = { protect };
