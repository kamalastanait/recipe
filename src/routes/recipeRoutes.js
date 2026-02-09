const express = require("express");
const Joi = require("joi");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const recipeController = require("../controllers/recipeController");

const router = express.Router();

const recipeSchema = Joi.object({
  title: Joi.string().min(2).max(120).required(),
  description: Joi.string().allow("").max(2000),
  ingredients: Joi.array().items(Joi.string().min(1).max(200)).default([]),
  steps: Joi.array().items(Joi.string().min(1).max(500)).default([]),
  cookingTimeMinutes: Joi.number().min(0).default(0),
  servings: Joi.number().min(1).default(1),
  imageUrl: Joi.string().allow("").max(500),
  tags: Joi.array().items(Joi.string().min(1).max(50)).default([])
});

router.use(protect);

router.post("/", validate(recipeSchema), recipeController.createRecipe);
router.get("/", recipeController.getRecipes);
router.get("/:id", recipeController.getRecipeById);
router.put("/:id", validate(recipeSchema), recipeController.updateRecipe);
router.delete("/:id", recipeController.deleteRecipe);

module.exports = router;
