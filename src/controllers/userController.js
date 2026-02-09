const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { username } = req.body;

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { username },
    { new: true, runValidators: true }
  ).select("-passwordHash");

  if (!updated) throw new ApiError(404, "User not found");

  res.json({ message: "Profile updated", user: updated });
});
