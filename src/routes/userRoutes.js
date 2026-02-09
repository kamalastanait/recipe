const express = require("express");
const Joi = require("joi");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const userController = require("../controllers/userController");

const router = express.Router();

const updateProfileSchema = Joi.object({
  username: Joi.string().min(2).max(50).required()
});

router.get("/me", protect, userController.getProfile);
router.put("/me", protect, validate(updateProfileSchema), userController.updateProfile);

module.exports = router;
