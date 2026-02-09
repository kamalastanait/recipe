const Recipe = require("../models/Recipe");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

// POST /api/resource
exports.createRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ message: "Recipe created", recipe });
});

// GET /api/resource
exports.getRecipes = asyncHandler(async (req, res) => {
  const recipes = await Recipe.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ count: recipes.length, recipes });
});

// GET /api/resource/:id
exports.getRecipeById = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findOne({ _id: req.params.id, owner: req.user._id });
  if (!recipe) throw new ApiError(404, "Recipe not found");
  res.json({ recipe });
});

// PUT /api/resource/:id
exports.updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!recipe) throw new ApiError(404, "Recipe not found");
  res.json({ message: "Recipe updated", recipe });
});

// DELETE /api/resource/:id
exports.deleteRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!recipe) throw new ApiError(404, "Recipe not found");
  res.json({ message: "Recipe deleted" });
});
