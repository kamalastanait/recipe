const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

exports.getRandomMeal = asyncHandler(async (req, res) => {
  const r = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");

  if (!r.ok) {
    throw new ApiError(502, `External API error: ${r.status}`);
  }

  const data = await r.json();
  const meal = data?.meals?.[0];

  if (!meal) {
    throw new ApiError(502, "External API returned no meal");
  }

  res.json({ meal });
});
