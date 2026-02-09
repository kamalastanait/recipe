const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },

    ingredients: [{ type: String, trim: true }],
    steps: [{ type: String, trim: true }],

    cookingTimeMinutes: { type: Number, min: 0, default: 0 },
    servings: { type: Number, min: 1, default: 1 },

    imageUrl: { type: String, trim: true },
    tags: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Recipe", recipeSchema);
